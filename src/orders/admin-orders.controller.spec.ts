import { type INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminOrdersController } from './admin-orders.controller.js';
import { OrdersService } from './orders.service.js';

const findAll = vi.fn();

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
    controllers: [AdminOrdersController],
    providers: [
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_GUARD, useClass: RolesGuard },
      { provide: OrdersService, useValue: { findAll } },
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, jwt: moduleRef.get(JwtService) };
}

describe('GET /admin/orders', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;

  beforeEach(async () => {
    findAll.mockReset();
    findAll.mockResolvedValue([
      {
        id: 9,
        userId: 3,
        products: [],
        total: 10,
        discountedTotal: 10,
        totalProducts: 1,
        totalQuantity: 1,
      },
      {
        id: 4,
        userId: 7,
        products: [],
        total: 5,
        discountedTotal: 5,
        totalProducts: 1,
        totalQuantity: 1,
      },
    ]);
    const created = await createApp();
    app = created.app;
    jwt = created.jwt;
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 401 when the token is missing', async () => {
    const response = await request(app.getHttpServer()).get('/admin/orders');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      message: 'Unauthorized',
      statusCode: 401,
    });
    expect(findAll).not.toHaveBeenCalled();
  });

  it('returns 403 when a valid token is not ADMIN', async () => {
    const token = await jwt.signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });

    const response = await request(app.getHttpServer())
      .get('/admin/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      message: 'Forbidden resource',
      error: 'Forbidden',
      statusCode: 403,
    });
    expect(findAll).not.toHaveBeenCalled();
  });

  it('returns every order for an ADMIN token', async () => {
    const token = await jwt.signAsync({
      sub: 1,
      email: 'admin@example.com',
      role: 'ADMIN',
    });

    const response = await request(app.getHttpServer())
      .get('/admin/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(findAll).toHaveBeenCalledOnce();
    expect(response.body).toEqual([
      {
        id: 9,
        userId: 3,
        products: [],
        total: 10,
        discountedTotal: 10,
        totalProducts: 1,
        totalQuantity: 1,
      },
      {
        id: 4,
        userId: 7,
        products: [],
        total: 5,
        discountedTotal: 5,
        totalProducts: 1,
        totalQuantity: 1,
      },
    ]);
  });
});
