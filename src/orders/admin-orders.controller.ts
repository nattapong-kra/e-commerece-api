import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../auth/roles.decorator.js';
import { OrderResponse } from './dto/order-response.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller('admin')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('orders')
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOkResponse({ type: [OrderResponse] })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse({ description: 'Forbidden resource' })
  findAll(): Promise<OrderResponse[]> {
    return this.ordersService.findAll();
  }
}
