import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './addresses.entity';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class AddressesService {
    constructor(
        @InjectRepository(Address)
        private addressesRepository: Repository<Address>,
        private customersService: CustomersService,
    ) { }

    async create(customerId: string, address: string): Promise<Address> {
        const customer = await this.customersService.findByPhoneNumber(customerId) ||
            await this.customersService.findByCustomerCode(customerId) ||
            await this.customersService.findById(customerId);

        if (!customer) {
            throw new Error('Customer not found');
        }

        const newAddress = this.addressesRepository.create({ address, customer });
        return this.addressesRepository.save(newAddress);
    }
}