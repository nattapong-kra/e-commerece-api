import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { Category } from './dto/category-response.dto.js';
import {
  PaginationQueryDto,
  toPagination,
} from './dto/pagination-query.dto.js';
import { ProductListResponse } from './dto/product-list-response.dto.js';
import { Product } from './dto/product-response.dto.js';
import { ProductsService } from './products.service.js';
import type { PublicCategory } from './products.service.js';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get('categories')
  @ApiOkResponse({ type: [Category] })
  findCategories(): Promise<PublicCategory[]> {
    return this.productsService.findCategories();
  }

  @Public()
  @Get()
  @ApiOkResponse({ type: ProductListResponse })
  findAll(@Query() query: PaginationQueryDto): Promise<ProductListResponse> {
    return this.productsService.findPage({}, toPagination(query));
  }

  @Public()
  @Get('category/:slug')
  @ApiOkResponse({ type: ProductListResponse })
  findByCategory(
    @Param('slug') slug: string,
    @Query() query: PaginationQueryDto,
  ): Promise<ProductListResponse> {
    return this.productsService.findByCategory(slug, toPagination(query));
  }

  @Public()
  @Get(':id')
  @ApiOkResponse({ type: Product })
  @ApiNotFoundResponse({ description: 'Product 9999 not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findOne(id);
  }
}
