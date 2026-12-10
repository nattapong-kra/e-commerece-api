import { Controller, Get, Req } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppController } from '../app.controller.js';
import { AppService } from '../app.service.js';
import { ProductsController } from '../products/products.controller.js';
import { ProductsService } from '../products/products.service.js';
import type { AuthenticatedRequest } from './authenticated-request.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import type { MeResponse } from './dto/me-response.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { Public } from './public.decorator.js';

const signup = vi.fn();
const login = vi.fn();
const refresh = vi.fn();
const logout = vi.fn();
const findCategories = vi.fn();

@Controller('locked')
class LockedController {
  @Get()
  current(@Req() request: AuthenticatedRequest): MeResponse {
    return request.user;
  }
}

@Public()
@Controller('class-public')
class ClassPublicController {
  @Get()
  open(): { ok: true } {
    return { ok: true };
  }
}

@Controller('handler-public')
class HandlerPublicController {
  @Public()
  @Get()
  open(): { ok: true } {
    return { ok: true };
  }

  @Get('locked')
  locked(): { ok: true } {
    return { ok: true };
  }
}

async function createApp(): Promise<{
  app: INestApplication<App>;
  jwt: JwtService;
}> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      JwtModule.register({
        secret: 'test-secret',
        signOptions: { expiresIn: 900 },
      }),
    ],
    controllers: [
      AuthController,
      LockedController,
      ClassPublicController,
      HandlerPublicController,
      ProductsController,
      AppController,
    ],
    providers: [
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: AuthService, useValue: { signup, login, refresh, logout } },
      { provide: ProductsService, useValue: { findCategories } },
      { provide: AppService, useValue: { getHello: () => 'Hello World!' } },
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, jwt: moduleRef.get(JwtService) };
}

function expectUnauthorized(response: request.Response): void {
  expect(response.status).toBe(401);
  expect(response.status).not.toBe(403);
  expect(response.body).toMatchObject({
    message: 'Unauthorized',
    statusCode: 401,
  });
}

describe('JwtAuthGuard', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;

  beforeEach(async () => {
    signup.mockReset();
    login.mockReset();
    refresh.mockReset();
    logout.mockReset();
    findCategories.mockReset();
    signup.mockResolvedValue({
      id: 1,
      email: 'student@example.com',
      name: 'Student',
      role: 'USER',
      createdAt: '2026-12-10T00:00:00.000Z',
    });
    login.mockResolvedValue({ accessToken: 'unused' });
    const created = await createApp();
    app = created.app;
    jwt = created.jwt;
  });

  afterEach(async () => {
    await app.close();
  });

  it('reads handler and class @Public metadata', async () => {
    await request(app.getHttpServer()).get('/class-public').expect(200);
    await request(app.getHttpServer()).get('/handler-public').expect(200);
    const locked = await request(app.getHttpServer()).get(
      '/handler-public/locked',
    );
    expectUnauthorized(locked);
  });

  it('leaves signup and login callable without a token', async () => {
    await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ email: 'student@example.com', password: 'secret123', name: 'A' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'student@example.com', password: 'secret123' })
      .expect(200);
    expect(signup).toHaveBeenCalledOnce();
    expect(login).toHaveBeenCalledOnce();
  });

  it('refreshes without an access token, including an expired one', async () => {
    refresh.mockResolvedValue({
      accessToken: 'next-access',
      refreshToken: 'next-refresh',
    });
    const expired = await jwt.signAsync(
      { sub: 7, email: 'student@example.com', role: 'USER' },
      { expiresIn: -10 },
    );

    const withoutToken = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken: 'current-refresh' });
    const withExpiredAccess = await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Authorization', `Bearer ${expired}`)
      .send({ refreshToken: 'current-refresh' });

    expect(withoutToken.status).toBe(200);
    expect(withoutToken.body).toEqual({
      accessToken: 'next-access',
      refreshToken: 'next-refresh',
    });
    expect(withExpiredAccess.status).toBe(200);
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(refresh).toHaveBeenCalledWith({ refreshToken: 'current-refresh' });
  });

  it('requires an access token for logout and returns 204', async () => {
    const missing = await request(app.getHttpServer()).post('/auth/logout');
    expectUnauthorized(missing);

    const token = await jwt.signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });
    const response = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(logout).toHaveBeenCalledOnce();
    expect(logout).toHaveBeenCalledWith(7);
  });

  it('returns the token claims from GET /auth/me without calling auth services', async () => {
    const token = await jwt.signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
    });
    expect(signup).not.toHaveBeenCalled();
    expect(login).not.toHaveBeenCalled();
    expect(findCategories).not.toHaveBeenCalled();
  });

  it('rejects a missing, malformed, expired, or foreign token with 401', async () => {
    const expired = await jwt.signAsync(
      { sub: 7, email: 'student@example.com', role: 'USER' },
      { expiresIn: -10 },
    );
    const foreign = await new JwtService({
      secret: 'other-secret',
      signOptions: { expiresIn: 900 },
    }).signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });
    const valid = await jwt.signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });

    const cases = [
      request(app.getHttpServer()).get('/auth/me'),
      request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer'),
      request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Basic abc'),
      request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${expired}`),
      request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${foreign}`),
      request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer not-a-jwt'),
      request(app.getHttpServer())
        .get('/locked')
        .set('Authorization', `Bearer ${valid} extra`),
    ];

    for (const pending of cases) {
      expectUnauthorized(await pending);
    }

    const allowed = await request(app.getHttpServer())
      .get('/locked')
      .set('Authorization', `Bearer ${valid}`);
    expect(allowed.status).toBe(200);
    expect(allowed.body).toEqual({
      id: 7,
      email: 'student@example.com',
      role: 'USER',
    });
  });

  it('keeps existing routes locked', async () => {
    const categories = await request(app.getHttpServer()).get(
      '/products/categories',
    );
    const root = await request(app.getHttpServer()).get('/');

    expectUnauthorized(categories);
    expectUnauthorized(root);
    expect(findCategories).not.toHaveBeenCalled();
  });
});
