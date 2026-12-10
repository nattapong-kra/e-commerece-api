import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator.js';
import { AddCartDto } from './dto/add-cart.dto.js';
import { OrderResponse } from './dto/order-response.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('carts')
@Controller('carts')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Post('add')
  @ApiCreatedResponse({ type: OrderResponse })
  @ApiBadRequestResponse()
  add(@Body() dto: AddCartDto): Promise<OrderResponse> {
    return this.ordersService.add(dto);
  }
}
