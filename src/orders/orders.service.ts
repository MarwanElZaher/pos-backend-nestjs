import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Order } from './orders.entity';

export type shiftSummaryInput = {
  date: Date;
  shiftOwner: string;
  openingAmount: number;
  closingAmount: number;
};

export type shiftSummary = {
  cash: number;
  visa: number;
  instapay: number;
  totalPayment: number;
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly OrderRepository: Repository<Order>,
  ) { }

  findAll(): Promise<Order[]> {
    return this.OrderRepository.find({
      order: {
        date: 'DESC',
        order_number: 'DESC',
      },
    });
  }

  findOne(date: string): Promise<Order[]> {
    return this.OrderRepository.createQueryBuilder('invoice')
      .where(`CAST(invoice.date AS DATE) = :date`, { date })
      .getMany();
  }

  async findById(id: string): Promise<Order> {
    try {
      const order = await this.OrderRepository.findOne({
        where: { id },
        relations: ['shift', 'customer', 'address'],
      })
      return order || null;
    } catch (error) {
      throw new Error(`Failed to fetch order: ${error.message}`);
    }
  }

  async findLatestInvoice(): Promise<Order | null> {
    return await this.OrderRepository.createQueryBuilder('invoice')
      .orderBy('invoice.date', 'DESC')
      .addOrderBy('invoice.order_number', 'DESC')
      .limit(1)
      .getOne();
  }

  create(Order: Order): Promise<Order> {
    return this.OrderRepository.save(Order);
  }

  async update(id: string, Order: Order): Promise<Order> {
    await this.OrderRepository.update(id, Order);
    return this.OrderRepository.findOneBy({ id });
  }

  async delete(id: number): Promise<void> {
    await this.OrderRepository.delete(id);
  }

  async calculateShiftSummary(shiftId: string) {
    const orders = await this.OrderRepository.findBy({ shiftId });
    const result: shiftSummary = {
      cash: 0,
      visa: 0,
      instapay: 0,
      totalPayment: 0,
    };
    orders.forEach((order) => {
      if (order.payment_method === 'CASH') {
        result.cash += order.items.reduce((acc, item) => {
          return acc + item.count * item.price;
        }, 0);
      } else if (order.payment_method === 'VISA') {
        result.visa += order.items.reduce((acc, item) => {
          return acc + item.count * item.price;
        }, 0);
      } else if (order.payment_method === 'INSTAPAY') {
        result.instapay += order.items.reduce((acc, item) => {
          return acc + item.count * item.price;
        }, 0);
      }
    });
    result.totalPayment = result.cash + result.visa + result.instapay;
    return result;
  }
}
