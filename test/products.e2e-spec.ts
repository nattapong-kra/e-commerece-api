import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Products (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /products/categories returns 24 categories', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/categories')
      .expect(200);

    expect(response.body).toHaveLength(24);
    for (const category of response.body) {
      expect(category).toHaveProperty('name');
      expect(category).toHaveProperty('slug');
      expect(category).toHaveProperty('url');
    }
  });

  it('GET /products/1 returns Velvet Matte Lipstick', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/1')
      .expect(200);

    expect(Object.keys(response.body)).toHaveLength(22);
    expect(response.body.title).toBe('Velvet Matte Lipstick');
    expect(typeof response.body.category).toBe('string');
    expect(Array.isArray(response.body.reviews)).toBe(true);
  });

  it('GET /products/9999 returns 404', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/9999')
      .expect(404);

    expect(response.body).toMatchObject({
      message: 'Product 9999 not found',
    });
  });

  it('GET /products/abc returns 400', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/abc')
      .expect(400);

    expect(response.body).toHaveProperty('message');
  });
});
