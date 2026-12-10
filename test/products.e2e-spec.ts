import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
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
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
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

  it('GET /products?limit=5&skip=0 returns a page of 5', async () => {
    const response = await request(app.getHttpServer())
      .get('/products?limit=5&skip=0')
      .expect(200);

    expect(Object.keys(response.body)).toEqual([
      'products',
      'total',
      'skip',
      'limit',
    ]);
    expect(response.body.limit).toBe(5);
    expect(response.body.skip).toBe(0);
    expect(response.body.products).toHaveLength(5);
  });

  it('GET /products?limit=0 returns 400', async () => {
    const response = await request(app.getHttpServer())
      .get('/products?limit=0')
      .expect(400);

    expect(response.body).toHaveProperty('message');
  });

  it('GET /products?limit=101 returns 400', async () => {
    const response = await request(app.getHttpServer())
      .get('/products?limit=101')
      .expect(400);

    expect(response.body).toHaveProperty('message');
  });

  it('GET /products/category/groceries → total 27', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/category/groceries?limit=20&skip=0')
      .expect(200);

    expect(response.body.total).toBe(27);
  });

  it('GET /products/category/nope → 200, empty envelope', async () => {
    const response = await request(app.getHttpServer())
      .get('/products/category/nope?limit=5&skip=0')
      .expect(200);

    expect(response.body.products).toEqual([]);
    expect(response.body.total).toBe(0);
  });
});
