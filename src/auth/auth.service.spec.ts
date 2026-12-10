import { UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { PasswordService } from './password.service.js';

const findUnique = vi.fn();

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
      {
        provide: PrismaService,
        useValue: {
          user: { findUnique },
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

describe('AuthService.login', () => {
  beforeEach(() => {
    findUnique.mockReset();
  });

  it('returns an access token whose payload is sub, email, role, and a 900s lifetime', async () => {
    const { service, jwt, passwords } = await createService();
    const passwordHash = await passwords.hash('secret123');
    findUnique.mockResolvedValue({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
      passwordHash,
    });

    const result = await service.login({
      email: 'student@example.com',
      password: 'secret123',
    });

    expect(Object.keys(result)).toEqual(['accessToken']);
    const decoded = jwt.verify(result.accessToken);
    if (
      typeof decoded !== 'object' ||
      decoded.exp === undefined ||
      decoded.iat === undefined
    ) {
      throw new UnauthorizedException('token payload incomplete');
    }
    expect(decoded.sub).toBe(7);
    expect(decoded.email).toBe('student@example.com');
    expect(decoded.role).toBe('USER');
    expect(decoded.exp - decoded.iat).toBe(900);
    expect(decoded).not.toHaveProperty('password');
    expect(decoded).not.toHaveProperty('passwordHash');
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
  });
});
