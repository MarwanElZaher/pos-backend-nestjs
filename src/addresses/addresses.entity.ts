import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Customer } from '../customers/customers.entity';
import { Order } from 'src/orders/orders.entity';

@Entity()
export class Address {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    address: string;

    @ManyToOne(() => Customer, (customer) => customer.addresses)
    customer: Customer;

    @OneToMany(() => Order, (order) => order.address)
    orders: Order[];
}