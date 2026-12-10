import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthRole } from './authenticated-request.js';
import type { LoginDto } from './dto/login.dto.js';
import type { LoginResponse } from './dto/login-response.dto.js';
import type { RefreshDto } from './dto/refresh.dto.js';
import type { SignupDto } from './dto/signup.dto.js';
import type { UserResponse } from './dto/user-response.dto.js';
import { refreshTokenConfig } from './jwt-config.js';
import { PasswordService } from './password.service.js';
import {
  hashRefreshToken,
  refreshTokenHashMatches,
  refreshTokenSubject,
} from './refresh-token.js';

interface TokenUser {
  id: number;
  email: string;
  role: AuthRole;
}

@Injectable()
export class AuthService {
  private readonly refreshSecret: string;
  private readonly refreshExpiresIn: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    const refresh = refreshTokenConfig(config);
    this.refreshSecret = refresh.secret;
    this.refreshExpiresIn = refresh.expiresIn;
  }

  async signup(dto: SignupDto): Promise<UserResponse> {
    const passwordHash = await this.passwords.hash(dto.password);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          passwordHash,
          name: dto.name,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      });
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      };
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });
    const passwordMatches =
      user !== null &&
      (await this.passwords.compare(dto.password, user.passwordHash));
    if (user === null || !passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueTokenPair(user);
  }

  async refresh(dto: RefreshDto): Promise<LoginResponse> {
    const userId = await this.subjectFromRefreshToken(dto.refreshToken);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        refreshTokenHash: true,
      },
    });
    const presentedHash = hashRefreshToken(dto.refreshToken);
    if (
      user === null ||
      user.refreshTokenHash === null ||
      !refreshTokenHashMatches(user.refreshTokenHash, presentedHash)
    ) {
      throw new UnauthorizedException();
    }

    const refreshToken = await this.signRefreshToken(user.id);
    const rotated = await this.prisma.user.updateMany({
      where: { id: user.id, refreshTokenHash: user.refreshTokenHash },
      data: { refreshTokenHash: hashRefreshToken(refreshToken) },
    });
    if (rotated.count !== 1) {
      throw new UnauthorizedException();
    }

    const accessToken = await this.signAccessToken(user);
    return { accessToken, refreshToken };
  }

  async logout(userId: number): Promise<void> {
    await this.prisma.user.updateMany({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });
  }

  private async issueTokenPair(user: TokenUser): Promise<LoginResponse> {
    const accessToken = await this.signAccessToken(user);
    const refreshToken = await this.signRefreshToken(user.id);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: hashRefreshToken(refreshToken) },
    });
    return { accessToken, refreshToken };
  }

  private signAccessToken(user: TokenUser): Promise<string> {
    return this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  private signRefreshToken(userId: number): Promise<string> {
    return this.jwt.signAsync(
      { sub: userId },
      {
        secret: this.refreshSecret,
        expiresIn: this.refreshExpiresIn,
        jwtid: randomUUID(),
      },
    );
  }

  private async subjectFromRefreshToken(token: string): Promise<number> {
    try {
      const verified: object = await this.jwt.verifyAsync<object>(token, {
        secret: this.refreshSecret,
      });
      const sub = refreshTokenSubject(verified);
      if (sub === undefined) {
        throw new UnauthorizedException();
      }
      return sub;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException();
    }
  }
}
