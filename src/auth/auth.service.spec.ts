import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { hashRefreshToken } from './refresh-token.js';
import { PasswordService } from './password.service.js';

const findUnique = vi.fn();
const update = vi.fn();
const updateMany = vi.fn();

const REFRESH_SECRET = 'refresh-secret';
const REFRESH_EXPIRES_IN = 604800;

function testConfig(): ConfigService {
  return new ConfigService({
    JWT_REFRESH_SECRET: REFRESH_SECRET,
    JWT_REFRESH_EXPIRES_IN: String(REFRESH_EXPIRES_IN),
  });
}

async function createService(): Promise<{
  service: AuthService;
  jwt: JwtService;
  passwords: PasswordService;
}> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      JwtModule.register({
        secret: 'test-secret',
        signOptions: { expiresIn: 900 },
      }),
    ],
    providers: [
      AuthService,
      PasswordService,
      { provide: ConfigService, useValue: testConfig() },
      {
        provide: PrismaService,
        useValue: {
          user: { findUnique, update, updateMany },
        },
      },
    ],
  }).compile();

  return {
    service: moduleRef.get(AuthService),
    jwt: moduleRef.get(JwtService),
    passwords: moduleRef.get(PasswordService),
  };
}

interface AccessClaims {
  sub: unknown;
  email: unknown;
  role: unknown;
  exp: number;
  iat: number;
}

function isAccessClaims(value: object): value is AccessClaims {
  return (
    'sub' in value &&
    'email' in value &&
    'role' in value &&
    'exp' in value &&
    'iat' in value &&
    typeof value.exp === 'number' &&
    typeof value.iat === 'number'
  );
}

function readAccessClaims(payload: object): AccessClaims {
  if (!isAccessClaims(payload)) {
    throw new UnauthorizedException('token payload incomplete');
  }
  return payload;
}

interface RefreshClaims {
  sub: unknown;
  exp: number;
  iat: number;
  jti: string;
}

function isRefreshClaims(value: object): value is RefreshClaims {
  return (
    'sub' in value &&
    'exp' in value &&
    'iat' in value &&
    'jti' in value &&
    typeof value.exp === 'number' &&
    typeof value.iat === 'number' &&
    typeof value.jti === 'string'
  );
}

function verifyRefresh(jwt: JwtService, token: string): RefreshClaims {
  const decoded: object = jwt.verify<object>(token, {
    secret: REFRESH_SECRET,
  });
  if (!isRefreshClaims(decoded)) {
    throw new UnauthorizedException('refresh token payload incomplete');
  }
  return decoded;
}

describe('AuthService.login', () => {
  beforeEach(() => {
    findUnique.mockReset();
    update.mockReset();
    updateMany.mockReset();
    update.mockResolvedValue({});
    updateMany.mockResolvedValue({ count: 1 });
  });

  it('returns an access token and a one-time refresh token signed with the refresh secret', async () => {
    const { service, jwt, passwords } = await createService();
    const passwordHash = await passwords.hash('secret123');
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      passwordHash,
    });

    const first = await service.login({
      email: 'student@example.com',
      password: 'secret123',
    });
    const second = await service.login({
      email: 'student@example.com',
      password: 'secret123',
    });

    expect(Object.keys(first)).toEqual(['accessToken', 'refreshToken']);
    const access = readAccessClaims(jwt.verify<object>(first.accessToken));
    expect(access.sub).toBe(7);
    expect(access.email).toBe('student@example.com');
    expect(access.role).toBe('USER');
    expect(access.exp - access.iat).toBe(900);
    expect(access).not.toHaveProperty('password');
    expect(access).not.toHaveProperty('passwordHash');

    expect(() => jwt.verify(first.refreshToken)).toThrow();
    const refresh = verifyRefresh(jwt, first.refreshToken);
    const secondRefresh = verifyRefresh(jwt, second.refreshToken);
    expect(refresh.sub).toBe(7);
    expect(refresh.exp - refresh.iat).toBe(REFRESH_EXPIRES_IN);
    expect(first.refreshToken).not.toBe(second.refreshToken);
    expect(refresh.jti).not.toBe(secondRefresh.jti);

    const storedHash = hashRefreshToken(first.refreshToken);
    expect(storedHash).toMatch(/^[0-9a-f]{64}$/);
    expect(update).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { refreshTokenHash: storedHash },
    });
  });

  it('returns the same 401 for an unknown email and a wrong password', async () => {
    const { service, passwords } = await createService();
    findUnique.mockResolvedValueOnce(null);
    const unknownEmail = await service
      .login({ email: 'missing@example.com', password: 'secret123' })
      .catch((error: unknown) => error);

    findUnique.mockResolvedValueOnce({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      passwordHash: await passwords.hash('secret123'),
    });
    const wrongPassword = await service
      .login({ email: 'student@example.com', password: 'nope-nope' })
      .catch((error: unknown) => error);

    expect(unknownEmail).toBeInstanceOf(UnauthorizedException);
    expect(wrongPassword).toBeInstanceOf(UnauthorizedException);
    if (
      unknownEmail instanceof UnauthorizedException &&
      wrongPassword instanceof UnauthorizedException
    ) {
      expect(unknownEmail.message).toBe('Invalid credentials');
      expect(wrongPassword.message).toBe(unknownEmail.message);
      expect(unknownEmail.getStatus()).toBe(wrongPassword.getStatus());
    }
    expect(update).not.toHaveBeenCalled();
  });
});

describe('AuthService.refresh', () => {
  beforeEach(() => {
    findUnique.mockReset();
    update.mockReset();
    updateMany.mockReset();
    update.mockResolvedValue({});
    updateMany.mockResolvedValue({ count: 1 });
  });

  async function loginToken(): Promise<{
    service: AuthService;
    jwt: JwtService;
    refreshToken: string;
  }> {
    const created = await createService();
    const passwordHash = await created.passwords.hash('secret123');
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      passwordHash,
    });
    const logged = await created.service.login({
      email: 'student@example.com',
      password: 'secret123',
    });
    return {
      service: created.service,
      jwt: created.jwt,
      refreshToken: logged.refreshToken,
    };
  }

  it('returns a new pair and stores the new hash, then rejects the used token', async () => {
    const { service, jwt, refreshToken } = await loginToken();
    const storedHash = hashRefreshToken(refreshToken);
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      refreshTokenHash: storedHash,
    });

    const rotated = await service.refresh({ refreshToken });

    expect(rotated.accessToken).not.toBe('');
    expect(rotated.refreshToken).not.toBe(refreshToken);
    const access = readAccessClaims(jwt.verify<object>(rotated.accessToken));
    expect(access.sub).toBe(7);
    expect(access.email).toBe('student@example.com');
    expect(access.role).toBe('USER');
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 7, refreshTokenHash: storedHash },
      data: { refreshTokenHash: hashRefreshToken(rotated.refreshToken) },
    });

    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      refreshTokenHash: hashRefreshToken(rotated.refreshToken),
    });
    const reused = await service
      .refresh({ refreshToken })
      .catch((error: unknown) => error);
    expect(reused).toBeInstanceOf(UnauthorizedException);
    if (reused instanceof UnauthorizedException) {
      expect(reused.message).toBe('Unauthorized');
      expect(reused.getStatus()).toBe(401);
    }
  });

  it('rejects a refresh token whose hash no longer matches, even if the signature is valid', async () => {
    const { service, refreshToken } = await loginToken();
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      refreshTokenHash: hashRefreshToken('some-other-token'),
    });
    updateMany.mockClear();

    const error = await service
      .refresh({ refreshToken })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('rejects a malformed refresh token', async () => {
    const { service } = await createService();

    const error = await service
      .refresh({ refreshToken: 'not-a-jwt' })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('rejects when a concurrent refresh already rotated the stored hash', async () => {
    const { service, refreshToken } = await loginToken();
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      refreshTokenHash: hashRefreshToken(refreshToken),
    });
    updateMany.mockResolvedValue({ count: 0 });

    const error = await service
      .refresh({ refreshToken })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(UnauthorizedException);
  });
});

describe('AuthService.logout', () => {
  beforeEach(() => {
    findUnique.mockReset();
    update.mockReset();
    updateMany.mockReset();
  });

  it('clears the stored refresh-token hash', async () => {
    const { service } = await createService();
    updateMany.mockResolvedValue({ count: 1 });

    await service.logout(7);

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { refreshTokenHash: null },
    });
  });
});
