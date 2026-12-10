import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Product } from './dto/product-response.dto.js';
import { toProduct } from './product.mapper.js';

export interface PublicCategory {
  slug: string;
  name: string;
  url: string;
}

export function readAppUrl(configService: ConfigService): string {
  const raw = configService.get<string>('APP_URL');
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new InternalServerErrorException('APP_URL is not configured');
  }
  const appUrl = raw.trim();
  return appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;
}

export function toPublicCategories(
  appUrl: string,
  categories: ReadonlyArray<{ slug: string; name: string }>,
): PublicCategory[] {
  return categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    url: `${appUrl}/products/category/${category.slug}`,
  }));
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async findCategories(): Promise<PublicCategory[]> {
    const appUrl = readAppUrl(this.configService);
    const categories = await this.prisma.category.findMany({
      orderBy: { slug: 'asc' },
      select: { slug: true, name: true },
    });
    return toPublicCategories(appUrl, categories);
  }

  async findOne(id: number): Promise<Product> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: {
        categoryRef: true,
        reviews: { orderBy: { id: 'asc' } },
      },
    });
    if (row === null) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return toProduct(row);
  }
}
