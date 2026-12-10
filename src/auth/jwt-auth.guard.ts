import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type {
  AuthenticatedRequest,
  AuthRole,
} from './authenticated-request.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';

interface AccessTokenClaims {
  sub: number;
  email: string;
  role: AuthRole;
}

interface TokenFields {
  sub: unknown;
  email: unknown;
  role: unknown;
}

function hasTokenFields(value: object): value is TokenFields {
  return 'sub' in value && 'email' in value && 'role' in value;
}

function readRole(value: unknown): AuthRole | undefined {
  if (value === 'USER' || value === 'ADMIN') {
    return value;
  }
  return undefined;
}

function readClaims(value: unknown): AccessTokenClaims | undefined {
  if (typeof value !== 'object' || value === null || !hasTokenFields(value)) {
    return undefined;
  }
  const role = readRole(value.role);
  if (
    typeof value.sub !== 'number' ||
    !Number.isInteger(value.sub) ||
    typeof value.email !== 'string' ||
    value.email.length === 0 ||
    role === undefined
  ) {
    return undefined;
  }
  return { sub: value.sub, email: value.email, role };
}

function bearerToken(authorization: unknown): string | undefined {
  if (
    typeof authorization !== 'string' ||
    !authorization.startsWith('Bearer ')
  ) {
    return undefined;
  }
  const token = authorization.slice('Bearer '.length);
  if (token.length === 0 || token.includes(' ')) {
    return undefined;
  }
  return token;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic === true) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = bearerToken(request.headers.authorization);
    if (token === undefined) {
      throw new UnauthorizedException();
    }

    try {
      const verified: object = await this.jwt.verifyAsync<object>(token);
      const claims = readClaims(verified);
      if (claims === undefined) {
        throw new UnauthorizedException();
      }
      request.user = {
        id: claims.sub,
        email: claims.email,
        role: claims.role,
      };
      return true;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException();
    }
  }
}
