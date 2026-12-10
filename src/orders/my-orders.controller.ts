import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { AuthUser } from '../auth/authenticated-request.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { OrderResponse } from './dto/order-response.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller('orders')
export class MyOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOkResponse({ type: [OrderResponse] })
  @ApiUnauthorizedResponse()
  findMine(@CurrentUser() user: AuthUser): Promise<OrderResponse[]> {
    return this.ordersService.findMine(user.id);
  }
}
