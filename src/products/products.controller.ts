import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  PaginationQueryDto,
  toPagination,
} from './dto/pagination-query.dto.js';
import type { ProductListResponse } from './dto/product-list-response.dto.js';
import type { Product } from './dto/product-response.dto.js';
import { ProductsService } from './products.service.js';
import type { PublicCategory } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('categories')
  findCategories(): Promise<PublicCategory[]> {
    return this.productsService.findCategories();
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto): Promise<ProductListResponse> {
    return this.productsService.findPage({}, toPagination(query));
  }

  @Get('category/:slug')
  findByCategory(
    @Param('slug') slug: string,
    @Query() query: PaginationQueryDto,
  ): Promise<ProductListResponse> {
    return this.productsService.findByCategory(slug, toPagination(query));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findOne(id);
  }
}
