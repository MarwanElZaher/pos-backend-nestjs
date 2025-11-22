import { Shift } from '../shifts/shifts.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Customer } from '../customers/customers.entity';
import { Address } from 'src/addresses/addresses.entity';

type TItem = {
  name: string;
  count: number;
  price: number;
};

export enum PaymentMethod {
  VISA = 'VISA',
  INSTAPAY = 'INSTAPAY',
  CASH = 'CASH',
}

@Entity({ name: 'invoices' }) // Map to 'invoices' table
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  order_number: number;

  @Column('json')
  items: TItem[];

  @Column({
    type: 'timestamp without time zone',
    nullable: true,
  })
  date: string;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CASH,
  })
  payment_method: PaymentMethod;

  @ManyToOne(() => Shift, (shift) => shift.orders, { onDelete: 'SET NULL', eager: true })
  shift: Shift;

  @Column({ nullable: true })
  shiftId: string;

  @ManyToOne(() => Customer, (customer) => customer.orders, { eager: true })
  customer: Customer;

  @Column({ nullable: true })
  customerId: string;

  @ManyToOne(() => Address, (address) => address.orders, { eager: true })
  address: Address;

  @Column({ nullable: true })
  total_amount: number;

  @Column({ nullable: true })
  discount: number;

  @Column({ nullable: true })
  total_amount_after_discount: number;

  @Column({ nullable: true })
  comment: string;

  @Column({ nullable: true })
  delivery_time: string;
}