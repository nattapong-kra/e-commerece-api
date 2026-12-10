import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AddCartDto } from './dto/add-cart.dto.js';
import type {
  OrderResponse,
  OrderResponseProduct,
} from './dto/order-response.dto.js';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

interface PricedLine {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage: number | null;
  discountedPrice: number;
  thumbnail: string;
}

function toReceiptProduct(line: PricedLine): OrderResponseProduct {
  return {
    id: line.id,
    title: line.title,
    price: line.price,
    quantity: line.quantity,
    total: line.total,
    ...(line.discountPercentage === null
      ? {}
      : { discountPercentage: line.discountPercentage }),
    discountedPrice: line.discountedPrice,
    thumbnail: line.thumbnail,
  };
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async add(dto: AddCartDto): Promise<OrderResponse> {
    return this.prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: dto.products.map((item) => item.id) } },
        select: {
          id: true,
          title: true,
          price: true,
          discountPercentage: true,
          thumbnail: true,
        },
      });
      const productsById = new Map(
        products.map((product) => [product.id, product]),
      );

      const lines: PricedLine[] = [];
      for (const item of dto.products) {
        const product = productsById.get(item.id);
        if (product === undefined) {
          throw new NotFoundException(`Product ${item.id} not found`);
        }
        const price = roundMoney(product.price);
        const total = roundMoney(price * item.quantity);
        const discountPercentage = product.discountPercentage;
        lines.push({
          id: product.id,
          title: product.title,
          price,
          quantity: item.quantity,
          total,
          discountPercentage,
          discountedPrice: roundMoney(
            total * (1 - (discountPercentage ?? 0) / 100),
          ),
          thumbnail: product.thumbnail,
        });
      }

      const total = roundMoney(
        lines.reduce((sum, line) => sum + line.total, 0),
      );
      const discountedTotal = roundMoney(
        lines.reduce((sum, line) => sum + line.discountedPrice, 0),
      );
      const totalProducts = lines.length;
      const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);

      const order = await tx.order.create({
        data: {
          userId: dto.userId,
          total,
          discountedTotal,
          totalProducts,
          totalQuantity,
          address: dto.address.address,
          email: dto.address.email,
          phone: dto.address.phone,
          items: {
            create: lines.map((line) => ({
              quantity: line.quantity,
              total: line.total,
              discountedPrice: line.discountedPrice,
              title: line.title,
              thumbnail: line.thumbnail,
              price: line.price,
              discountPercentage: line.discountPercentage,
              productId: line.id,
            })),
          },
        },
        select: { id: true },
      });

      return {
        id: order.id,
        userId: dto.userId,
        products: lines.map((line) => toReceiptProduct(line)),
        total,
        discountedTotal,
        totalProducts,
        totalQuantity,
      };
    });
  }
}
