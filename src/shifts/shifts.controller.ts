import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Logger,
  Param,
  Post,
} from '@nestjs/common';
const moment = require('moment').default || require('moment');
import {
  closeShiftInput,
  openShiftInput,
  ShiftsService,
  shiftStatus,
} from './shifts.service';
import { Shift } from './shifts.entity';
import { PrintShiftSummary } from 'src/orders/services/print.service';

@Controller('shifts')
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) { }

  @Get()
  async findAll(): Promise<Shift[]> {
    try {
      return await this.shiftsService.findAll();
    } catch (error) {
      Logger.error(error, 'findAllShifts');
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  @Post('openshift')
  @HttpCode(200)
  async openShift(@Body() data: openShiftInput): Promise<Shift> {
    try {
      return await this.shiftsService.openShift({
        ...data,
        openDatetime: moment().format('YYYY-MM-DD HH:mm:ss'),
      });
    } catch (error) {
      Logger.error(error, this.openShift.name);
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('closeshift')
  @HttpCode(200)
  async closeShift(@Body() data: closeShiftInput): Promise<Shift> {
    try {
      const shift = await this.shiftsService.findOne(data.id);
      if (shift && shift?.isClosed) {
        throw new HttpException(
          {
            message: 'Shift is already closed',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error; // Rethrow custom errors without modifying them
      }
    }
    try {
      const shiftSummary = await this.shiftsService.closeShift({
        ...data,
        closeDatetime: moment().format('YYYY-MM-DD HH:mm:ss'),
      });

      try {
        if (shiftSummary && data.printSummary) {
          await PrintShiftSummary(shiftSummary);
        }
      } catch (printError) {
        Logger.error(printError, 'PrintShiftSummaryFailed');
      }
      return shiftSummary;
    } catch (error) {
      Logger.error(error, this.closeShift.name);
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('latestshift')
  async getLatestShift(): Promise<shiftStatus> {
    try {
      return await this.shiftsService.checkLatestShiftStatus();
    } catch (error) {
      Logger.error(error, this.getLatestShift.name);
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('printshift/:id')
  async printShiftSummary(@Param('id') id: string): Promise<void> {
    try {
      const shiftSummary = await this.shiftsService.findOne(id);
      if (!shiftSummary) {
        throw new HttpException(
          {
            message: 'Shift not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
      if (!shiftSummary.isClosed) {
        throw new HttpException(
          {
            message: "Can't print summary for open shift",
          },
          HttpStatus.BAD_REQUEST,
        );
      }
      try {
        await PrintShiftSummary(shiftSummary);
      } catch (printError) {
        Logger.error(printError, this.printShiftSummary.name);
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error; // Rethrow custom errors without modifying them
      }
      Logger.error(error.message || error, this.printShiftSummary.name);
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
