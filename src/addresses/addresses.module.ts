import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AddressesService } from './addresses.service';
import { AddressesController } from './addresses.controller';
import { Address } from './addresses.entity';
import { CustomersModule } from '../customers/customers.module';

@Module({
    imports: [TypeOrmModule.forFeature([Address]), CustomersModule],
    providers: [AddressesService],
    controllers: [AddressesController],
})
export class AddressesModule { }