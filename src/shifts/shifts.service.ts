import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Shift } from './shifts.entity';
import { Repository } from 'typeorm';
import { OrdersService } from 'src/orders/orders.service';
import { log } from 'console';

export type openShiftInput = {
  username: string;
  openingAmount: number;
  openDatetime: string;
};

export type closeShiftInput = {
  id: string;
  closingAmount: number;
  closeDatetime: string;
  printSummary?: boolean;
};

export type shiftStatus = {
  id?: string;
  username?: string;
  isclosed: boolean;
};
@Injectable()
export class ShiftsService {
  constructor(
    @InjectRepository(Shift)
    private readonly shiftRepository: Repository<Shift>,
    private readonly OrdersService: OrdersService,
  ) { }
  async findAll(): Promise<Shift[]> {
    try {
      return await this.shiftRepository.find({ where: { isClosed: true } });
    } catch (error) {
      Logger.error(error);
    }
  }

  async findOne(id: string): Promise<Shift> {
    try {
      return await this.shiftRepository.findOneBy({ id });
    } catch (error) {
      Logger.error(error);
    }
  }

  async openShift(shiftData: openShiftInput): Promise<Shift> {
    try {
      return await this.shiftRepository.save(shiftData);
    } catch (error) {
      Logger.error(error);
    }
  }

  async closeShift(shiftData: closeShiftInput): Promise<Shift> {
    const { closingAmount, id } = shiftData;
    try {
      const { openingAmount, openDatetime, username } =
        await this.shiftRepository.findOneBy({
          id,
        });
      if (openDatetime && username) {
        const { closeDatetime } = shiftData;
        const { cash, visa, instapay, totalPayment } =
          await this.OrdersService.calculateShiftSummary(id);
        const shortageAmount = closingAmount - cash;
        return await this.shiftRepository.save({
          id,
          username,
          openingAmount,
          openDatetime,
          closingAmount,
          closeDatetime,
          cash,
          visa,
          instapay,
          totalPayment,
          estimatedCashInRegister: cash,
          shortageAmount,
          isClosed: true,
        });
      }
    } catch (error) {
      Logger.error(error);
    }
  }

  async checkLatestShiftStatus(): Promise<shiftStatus> {
    try {
      const shift = await this.shiftRepository
        .createQueryBuilder('shift')
        .orderBy('shift.openDatetime', 'DESC') // Order by openDatetime in descending order
        .getOne();
      if (shift) {
        if (shift?.isClosed) {
          return {
            isclosed: true,
          };
        } else {
          return {
            id: shift?.id,
            username: shift?.username,
            isclosed: false,
          };
        }
      } else {
        return {
          isclosed: true,
        };
      }
    } catch (error) {
      Logger.error(error);
    }
  }
}
