import { Module } from '@nestjs/common';
import { MyOrdersController } from './my-orders.controller.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

@Module({
  controllers: [OrdersController, MyOrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
