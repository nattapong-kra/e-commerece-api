import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrdersService } from './orders.service.js';

const findMany = vi.fn();

async function createService(): Promise<OrdersService> {
  const moduleRef = await Test.createTestingModule({
    providers: [
      OrdersService,
      {
        provide: PrismaService,
        useValue: { order: { findMany } },
      },
    ],
  }).compile();
  return moduleRef.get(OrdersService);
}

describe('OrdersService.findMine', () => {
  beforeEach(() => {
    findMany.mockReset();
  });

  it('loads only that user, newest first, through the receipt mapper', async () => {
    findMany.mockResolvedValue([
      {
        id: 4,
        userId: 7,
        total: 24.98,
        discountedTotal: 22.89,
        totalProducts: 2,
        totalQuantity: 3,
        items: [
          {
            productId: 1,
            title: 'Velvet Matte Lipstick',
            price: 9.99,
            quantity: 2,
            total: 19.98,
            discountPercentage: 10.48,
            discountedPrice: 17.89,
            thumbnail: 'lipstick.png',
          },
          {
            productId: 2,
            title: 'Plain Soap',
            price: 5,
            quantity: 1,
            total: 5,
            discountPercentage: null,
            discountedPrice: 5,
            thumbnail: 'soap.png',
          },
        ],
      },
    ]);
    const service = await createService();

    const orders = await service.findMine(7);

    expect(findMany).toHaveBeenCalledWith({
      where: { userId: 7 },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        userId: true,
        total: true,
        discountedTotal: true,
        totalProducts: true,
        totalQuantity: true,
        items: {
          orderBy: { id: 'asc' },
          select: {
            productId: true,
            title: true,
            price: true,
            quantity: true,
            total: true,
            discountPercentage: true,
            discountedPrice: true,
            thumbnail: true,
          },
        },
      },
    });
    expect(orders).toEqual([
      {
        id: 4,
        userId: 7,
        products: [
          {
            id: 1,
            title: 'Velvet Matte Lipstick',
            price: 9.99,
            quantity: 2,
            total: 19.98,
            discountPercentage: 10.48,
            discountedPrice: 17.89,
            thumbnail: 'lipstick.png',
          },
          {
            id: 2,
            title: 'Plain Soap',
            price: 5,
            quantity: 1,
            total: 5,
            discountedPrice: 5,
            thumbnail: 'soap.png',
          },
        ],
        total: 24.98,
        discountedTotal: 22.89,
        totalProducts: 2,
        totalQuantity: 3,
      },
    ]);
    expect(orders[0]?.products[1]).not.toHaveProperty('discountPercentage');
    expect(orders[0]).not.toHaveProperty('address');
    expect(orders[0]).not.toHaveProperty('createdAt');
  });

  it('returns an empty list when the user has no orders', async () => {
    findMany.mockResolvedValue([]);
    const service = await createService();

    await expect(service.findMine(7)).resolves.toEqual([]);
  });
});

describe('OrdersService.findAll', () => {
  beforeEach(() => {
    findMany.mockReset();
  });

  it('loads every order, newest first, without a user filter', async () => {
    findMany.mockResolvedValue([
      {
        id: 9,
        userId: 3,
        total: 10,
        discountedTotal: 9,
        totalProducts: 1,
        totalQuantity: 1,
        items: [
          {
            productId: 1,
            title: 'Velvet Matte Lipstick',
            price: 10,
            quantity: 1,
            total: 10,
            discountPercentage: 10,
            discountedPrice: 9,
            thumbnail: 'lipstick.png',
          },
        ],
      },
    ]);
    const service = await createService();

    const orders = await service.findAll();

    expect(findMany).toHaveBeenCalledWith({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        userId: true,
        total: true,
        discountedTotal: true,
        totalProducts: true,
        totalQuantity: true,
        items: {
          orderBy: { id: 'asc' },
          select: {
            productId: true,
            title: true,
            price: true,
            quantity: true,
            total: true,
            discountPercentage: true,
            discountedPrice: true,
            thumbnail: true,
          },
        },
      },
    });
    expect(orders).toEqual([
      {
        id: 9,
        userId: 3,
        products: [
          {
            id: 1,
            title: 'Velvet Matte Lipstick',
            price: 10,
            quantity: 1,
            total: 10,
            discountPercentage: 10,
            discountedPrice: 9,
            thumbnail: 'lipstick.png',
          },
        ],
        total: 10,
        discountedTotal: 9,
        totalProducts: 1,
        totalQuantity: 1,
      },
    ]);
  });

  it('returns an empty list when there are no orders', async () => {
    findMany.mockResolvedValue([]);
    const service = await createService();

    await expect(service.findAll()).resolves.toEqual([]);
  });
});
