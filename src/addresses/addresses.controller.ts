import { Controller, Post, Body, Param, NotFoundException } from '@nestjs/common';
import { AddressesService } from './addresses.service';
import { Address } from './addresses.entity';

@Controller('addresses')
export class AddressesController {
    constructor(private readonly addressesService: AddressesService) { }

    @Post(':customerId')
    async create(
        @Param('customerId') customerId: string,
        @Body('address') address: string,
    ): Promise<Address> {
        try {
            return await this.addressesService.create(customerId, address);
        } catch (error) {
            throw new NotFoundException(error.message);
        }
    }
}