import { randomUUID } from 'node:crypto';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const email = `auth-e2e-${randomUUID()}@example.com`;
const password = 'secret123';
const name = 'Auth E2E';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function collectKeys(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectKeys(item, keys);
    }
    return keys;
  }
  if (!isRecord(value)) {
    return keys;
  }
  for (const [key, nested] of Object.entries(value)) {
    keys.push(key);
    collectKeys(nested, keys);
  }
  return keys;
}

function readString(body: unknown, key: string): string | undefined {
  if (!isRecord(body)) {
    return undefined;
  }
  const value = body[key];
  if (typeof value !== 'string' || value.length === 0) {
    return undefined;
  }
  return value;
}

describe('auth (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken = '';
  let refreshToken = '';

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.get(PrismaService).user.deleteMany({ where: { email } });
    await app.close();
  });

  it('POST /auth/signup with a new email returns 201 and no password fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ email, password, name });

    expect(response.status).toBe(201);
    expect(
      collectKeys(response.body).filter((key) =>
        key.toLowerCase().includes('password'),
      ),
    ).toEqual([]);
    expect(readString(response.body, 'email')).toBe(email);
    expect(readString(response.body, 'name')).toBe(name);
    expect(readString(response.body, 'role')).toBe('USER');
    expect(readString(response.body, 'createdAt')).toEqual(expect.any(String));
  });

  it('POST /auth/signup with the same email returns 409', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ email, password, name });

    expect(response.status).toBe(409);
    expect(readString(response.body, 'message')).toBe(
      'Email already registered',
    );
  });

  it('POST /auth/login rejects a wrong password with the same message as an unknown email', async () => {
    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' });
    const unknownEmail = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: `missing-${randomUUID()}@example.com`,
        password,
      });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(readString(wrongPassword.body, 'message')).toBe(
      'Invalid credentials',
    );
    expect(readString(unknownEmail.body, 'message')).toBe(
      readString(wrongPassword.body, 'message'),
    );
  });

  it('POST /auth/login with the right password returns 200 and both tokens', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });

    expect(response.status).toBe(200);
    accessToken = readString(response.body, 'accessToken') ?? '';
    refreshToken = readString(response.body, 'refreshToken') ?? '';
    expect(accessToken).not.toBe('');
    expect(refreshToken).not.toBe('');
  });

  it('GET /auth/me without a token returns 401', async () => {
    const response = await request(app.getHttpServer()).get('/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      message: 'Unauthorized',
      statusCode: 401,
    });
  });

  it('GET /auth/me with the access token returns 200 and the signup email', async () => {
    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(readString(response.body, 'email')).toBe(email);
  });

  it('POST /auth/refresh rejects a refresh token that was just used', async () => {
    const first = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken });
    const usedAgain = await request(app.getHttpServer())
      .post('/auth/refresh')
      .send({ refreshToken });

    expect(first.status).toBe(200);
    expect(readString(first.body, 'accessToken')).toEqual(expect.any(String));
    expect(readString(first.body, 'refreshToken')).toEqual(expect.any(String));
    expect(usedAgain.status).toBe(401);
  });

  it('GET /admin/orders with a normal user token returns 403', async () => {
    const response = await request(app.getHttpServer())
      .get('/admin/orders')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      message: 'Forbidden resource',
      error: 'Forbidden',
      statusCode: 403,
    });
  });
});
