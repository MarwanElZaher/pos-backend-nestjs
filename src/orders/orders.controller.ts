import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
  Logger,
  HttpCode,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from './orders.entity';
import { PrinterServcie } from './services/print.service';
import { ShiftsService } from 'src/shifts/shifts.service';
const moment = require('moment').default || require('moment');

@Controller('Orders')
export class OrdersController {
  constructor(
    private readonly shiftsService: ShiftsService,
    private readonly OrdersService: OrdersService,
  ) { }

  @Get()
  async findAll(): Promise<Order[]> {
    try {
      return await this.OrdersService.findAll();
    } catch (error) {
      Logger.error(error, 'findAllOrders');
      throw new HttpException(
        {
          error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('latestOrder')
  async findLatestInvoice(): Promise<Order> {
    try {
      return await this.OrdersService.findLatestInvoice();
    } catch (error) {
      Logger.error(error, 'findLatestOrder');
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('printorder/:id')
  async printOrder(@Param('id') id: string): Promise<void> {
    try {
      const order = await this.OrdersService.findById(id);
      if (!order) {
        Logger.error(`Order ${id} not found`, this.printOrder.name);
        throw new HttpException(
          {
            message: 'Order not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      // Log the complete order data (for debugging)
      Logger.log(`Fetched order: ${JSON.stringify(order)}`, this.printOrder.name);


      try {
        await PrinterServcie(order);
        console.log('PrinterService Success', order);
      } catch (error) {
        Logger.error(error, this.printOrder.name);
      }
      return;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error; // Rethrow custom errors without modifying them
      }
      Logger.error(error, 'printOrderById');
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':date')
  async findOne(@Param('date') date: string): Promise<Order[]> {
    try {
      return await this.OrdersService.findOne(date);
    } catch (error) {
      Logger.error(error, 'getOrderByDate');
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  @HttpCode(200)
  async create(@Body() Order: Order): Promise<Order> {
    if (!Order.shiftId) {
      throw new HttpException(
        {
          error: 'No ShiftId provided',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
    try {
      const shift = await this.shiftsService.findOne(Order.shiftId);
      if (shift?.isClosed) {
        throw new HttpException(
          {
            message: `Shift ${shift.id} is already closed`,
          },
          HttpStatus.BAD_REQUEST,
        );
      }
      const order = await this.OrdersService.create({
        ...Order,
        date: moment().format('YYYY-MM-DD HH:mm:ss'),
      });
      try {
        const orderToPrint = await this.OrdersService.findById(order.id);
        await PrinterServcie(orderToPrint);
        Logger.log('PrinterService Success');
        Logger.log(order, "order created");
      } catch (printerError) {
        Logger.error(printerError, 'PrinterServiceFailed');
      }
      return order;
    } catch (error) {
      Logger.error(error, 'createOrder');
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id')
  @HttpCode(200)
  async update(@Param('id') id: string, @Body() Order: Order): Promise<Order> {
    try {
      return await this.OrdersService.update(id, Order);
    } catch (error) {
      Logger.error(error, 'updateOrder');
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  @HttpCode(200)
  async delete(@Param('id') id: number): Promise<void> {
    try {
      return await this.OrdersService.delete(id);
    } catch (error) {
      Logger.error(error, 'deleteOrder');
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
