import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrdersModule } from './orders/orders.module';
import { ItemsModule } from './items/items.module';
import { ShiftsModule } from './shifts/shifts.module';
import { AddressesModule } from './addresses/addresses.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        synchronize: true,
        logging: true,
        autoLoadEntities: true,
        extra: {
          createDatabaseIfNotExist: true,
        },
      }),
      inject: [ConfigService],
    }),
    OrdersModule,
    ItemsModule,
    ShiftsModule,
    AddressesModule,
    CustomersModule
  ],
})
export class AppModule { }
