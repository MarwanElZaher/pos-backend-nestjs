import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { Customer } from './customers.entity';
import { Address } from '../addresses/addresses.entity';
import { Order } from '../orders/orders.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Customer, Address, Order])],
    providers: [CustomersService],
    controllers: [CustomersController],
    exports: [CustomersService],
})
export class CustomersModule { }