import { Body, Controller, Post } from '@nestjs/common';
import { AddCartDto } from './dto/add-cart.dto.js';
import type { OrderResponse } from './dto/order-response.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('carts')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('add')
  add(@Body() dto: AddCartDto): Promise<OrderResponse> {
    return this.ordersService.add(dto);
  }
}
