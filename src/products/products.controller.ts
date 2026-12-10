import { Controller, Get } from '@nestjs/common';
import { ProductsService } from './products.service.js';
import type { PublicCategory } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('categories')
  findCategories(): Promise<PublicCategory[]> {
    return this.productsService.findCategories();
  }
}
