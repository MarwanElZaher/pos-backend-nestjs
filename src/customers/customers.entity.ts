import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Order } from '../orders/orders.entity';
import { Address } from '../addresses/addresses.entity'

@Entity({ name: 'customers' })
export class Customer {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true, name: 'customer_code', nullable: false })
    customerCode: string;

    @Column()
    name: string;

    @Column()
    phone_number: string;

    @OneToMany(() => Address, (address) => address.customer)
    addresses: Address[];

    @OneToMany(() => Order, (orders) => orders.customer)
    orders: Order[];
}