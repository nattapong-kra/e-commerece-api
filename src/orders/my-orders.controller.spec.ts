import { type INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { MyOrdersController } from './my-orders.controller.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

const findMine = vi.fn();
const add = vi.fn();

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
    controllers: [MyOrdersController, OrdersController],
    providers: [
      { provide: APP_GUARD, useClass: JwtAuthGuard },
      { provide: APP_GUARD, useClass: RolesGuard },
      { provide: OrdersService, useValue: { findMine, add } },
    ],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();
  return { app, jwt: moduleRef.get(JwtService) };
}

describe('GET /orders/me', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;

  beforeEach(async () => {
    findMine.mockReset();
    add.mockReset();
    findMine.mockImplementation((userId: number) =>
      Promise.resolve([
        {
          id: 4,
          userId,
          products: [],
          total: 0,
          discountedTotal: 0,
          totalProducts: 0,
          totalQuantity: 0,
        },
      ]),
    );
    add.mockResolvedValue({ id: 1 });
    const created = await createApp();
    app = created.app;
    jwt = created.jwt;
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 401 when the token is missing', async () => {
    const response = await request(app.getHttpServer()).get('/orders/me');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      message: 'Unauthorized',
      statusCode: 401,
    });
    expect(findMine).not.toHaveBeenCalled();
  });

  it('uses the token subject and ignores a userId query', async () => {
    const token = await jwt.signAsync({
      sub: 7,
      email: 'student@example.com',
      role: 'USER',
    });

    const response = await request(app.getHttpServer())
      .get('/orders/me')
      .query({ userId: 99 })
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(findMine).toHaveBeenCalledWith(7);
    expect(response.body).toEqual([
      {
        id: 4,
        userId: 7,
        products: [],
        total: 0,
        discountedTotal: 0,
        totalProducts: 0,
        totalQuantity: 0,
      },
    ]);
  });

  it('returns an empty list for a user with no orders', async () => {
    findMine.mockResolvedValue([]);
    const token = await jwt.signAsync({
      sub: 8,
      email: 'new@example.com',
      role: 'USER',
    });

    const response = await request(app.getHttpServer())
      .get('/orders/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('leaves POST /carts/add public', async () => {
    const response = await request(app.getHttpServer())
      .post('/carts/add')
      .send({ userId: 3 });

    expect(response.status).toBe(201);
    expect(add).toHaveBeenCalledOnce();
  });
});
