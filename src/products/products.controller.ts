import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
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

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findOne(id);
  }
}
