import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customers.entity';
import { Address } from '../addresses/addresses.entity';
import { Order } from '../orders/orders.entity';

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private customersRepository: Repository<Customer>,
        @InjectRepository(Address)
        private addressesRepository: Repository<Address>,
        @InjectRepository(Order)
        private ordersRepository: Repository<Order>,
    ) { }
    /**
   * Generate a unique customer code in the format CUST000001, CUST000002, etc.
   */
    private async generateCustomerCode(): Promise<string> {
        // Use query builder to fetch the last customer
        const lastCustomer = await this.customersRepository
            .createQueryBuilder('customer')
            .orderBy('customer.customer_code', 'DESC')
            .getOne();

        let lastCodeNumber = 0;
        if (lastCustomer && lastCustomer.customerCode) {
            const lastCode = lastCustomer.customerCode.replace('CUST', '');
            lastCodeNumber = parseInt(lastCode, 10);
        }

        const newCodeNumber = lastCodeNumber + 1;
        return `CUST${newCodeNumber.toString().padStart(6, '0')}`;
    }

    async updateCustomer(
        id: string,
        updatedCustomerData: Partial<Customer>,
    ): Promise<Customer> {
        // Find the customer by ID
        const customer = await this.customersRepository.findOneBy({ id });
        if (!customer) {
            throw new NotFoundException(`Customer with ID ${id} not found.`);
        }

        // Update the customer with the new data
        Object.assign(customer, updatedCustomerData);

        // Save the updated customer to the database
        return this.customersRepository.save(customer);
    }


    /**
     * Create a new customer.
     * Generates a unique customer code before saving.
     */
    async create(customerData: Omit<Customer, 'customer_code'>): Promise<Customer> {
        const customerCode = await this.generateCustomerCode();
        const customer = this.customersRepository.create({
            ...customerData,
            customerCode: customerCode,
        });
        return this.customersRepository.save(customer);
    }


    async findByPhoneNumber(phoneNumber: string): Promise<Customer> {
        return this.customersRepository.findOne({
            where: { phone_number: phoneNumber },
            relations: ['addresses', 'orders'],
        });
    }

    async findByCustomerCode(customerCode: string): Promise<Customer> {
        return this.customersRepository.findOne({
            where: { customerCode },
            relations: ['addresses', 'orders'],
        });
    }

    async findById(id: string): Promise<Customer> {
        return this.customersRepository.findOne({
            where: { id },
            relations: ['addresses', 'orders'],
        });
    }

    async addAddress(customerId: string, address: string): Promise<Address> {
        const customer = await this.customersRepository.findOneBy({ id: customerId });
        if (!customer) {
            throw new Error('Customer not found');
        }

        const newAddress = this.addressesRepository.create({ address, customer });
        return this.addressesRepository.save(newAddress);
    }

    async getOrders(customerId: string): Promise<Order[]> {
        return this.ordersRepository.find({
            where: { customerId },
            relations: ['shift'],
        });
    }

    async findAllWithRelations(): Promise<Customer[]> {
        return this.customersRepository.find({
            relations: ['addresses', 'orders'],
        });
    }
}