import { Controller, Post, Put, Body, Get, Param, NotFoundException } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { Customer } from './customers.entity';
import { Order } from '../orders/orders.entity';

@Controller('customers')
export class CustomersController {
    constructor(private readonly customersService: CustomersService) { }

    @Post()
    async create(@Body() customerData: Omit<Customer, 'customer_code'>): Promise<Customer> {
        return this.customersService.create(customerData);
    }
    @Put(':id') // Use PUT for full updates or PATCH for partial updates
    async updateCustomer(
        @Param('id') id: string,
        @Body() updatedCustomerData: Partial<Customer>, // Use Partial<Customer> for partial updates
    ): Promise<Customer> {
        const customer = await this.customersService.updateCustomer(id, updatedCustomerData);
        if (!customer) {
            throw new NotFoundException(`Customer with ID ${id} not found.`);
        }
        return customer;
    }
    @Get('phone/:phoneNumber')
    async findByPhoneNumber(@Param('phoneNumber') phoneNumber: string): Promise<Customer> {
        return this.customersService.findByPhoneNumber(phoneNumber);
    }

    @Get('code/:customerCode')
    async findByCustomerCode(@Param('customerCode') customerCode: string): Promise<Customer> {
        return this.customersService.findByCustomerCode(customerCode);
    }

    @Get(':customerId/orders')
    async getOrders(@Param('customerId') customerId: string): Promise<Order[]> {
        return this.customersService.getOrders(customerId);
    }

    @Get('with-relations')
    async findAllWithRelations(): Promise<Customer[]> {
        return this.customersService.findAllWithRelations();
    }

}