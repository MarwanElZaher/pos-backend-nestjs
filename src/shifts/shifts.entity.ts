import { Order } from 'src/orders/orders.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity({ schema: 'public', name: 'shifts' })
export class Shift {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ type: 'timestamp without time zone' })
  openDatetime: string;

  @Column({ type: 'timestamp without time zone', nullable: true })
  closeDatetime: string;

  @Column()
  username: string;

  @Column()
  openingAmount: number;

  @Column({ nullable: true })
  closingAmount: number;

  @Column({ nullable: true })
  cash: number;

  @Column({ nullable: true })
  visa: number;

  @Column({ nullable: true })
  instapay: number;

  @Column({ nullable: true })
  totalPayment: number;

  @Column({ nullable: true })
  estimatedCashInRegister: number;

  @Column({ nullable: true })
  shortageAmount: number;

  @OneToMany(() => Order, (order) => order.shift) // Relation with Order
  orders: Order[];

  @Column({ default: false })
  isClosed: boolean;
}
