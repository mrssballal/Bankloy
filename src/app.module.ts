import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthenticationModule } from './admin/authentication/authentication.module';
import { BanksModule } from './superadmin/banks/banks.module';
import { AdminusersModule } from './superadmin/adminusers/adminusers.module';
import { LeadsModule } from './leads/leads.module';
import { DepositsModule } from './deposits/deposits.module';
import { LoansModule } from './loans/loans.module';
import { BlogsModule } from './superadmin/blogs/blogs.module';
import { DocumentCollectionModule } from './document-collection/document-collection.module';
import { NotificationModule } from './notification/notification.module';
import { FirebaseModule } from './firebase/firebase.module';
import { BusinessAccountModule } from './business-account/business-account.module';
import { DebitCardModule } from './debit-card/debit-card.module';
import { CreditCardModule } from './credit-card/credit-card.module';
import { CustomerSupportModule } from './customer-support/customer-support.module';
import { CommissionModule } from './commission/commission.module';
import * as fs from 'fs';
import * as path from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('MYSQL_HOST'),
        port: config.get<number>('MYSQL_PORT'),
        username: config.get<string>('MYSQL_USER'),
        password: config.get<string>('MYSQL_PASSWORD'),
        database: config.get<string>('MYSQL_DB'),
        // entities: [__dirname + '/**/*.entities{.ts,.js}'],
        entities: [
          "dist/**/*.entity{.ts,.js}"
        ],
        migrations: [
          "dist/src/migration/**/*.{js,ts}"
        ],
        synchronize: false,
        ssl: {
      ca: fs.readFileSync('./src/certificates/server-ca.pem').toString(),
      cert: fs.readFileSync('./src/certificates/client-cert.pem').toString(),
      key: fs.readFileSync('./src/certificates/client-key.pem').toString(),
      rejectUnauthorized: true,  // Optional, verifies validity of certs
    },
        // migrationsRun: true,
        // synchronize: false,
      }),
    }), AuthModule, UsersModule, AuthenticationModule, BanksModule, AdminusersModule, LeadsModule, DepositsModule, LoansModule, BlogsModule, DocumentCollectionModule, NotificationModule, FirebaseModule, BusinessAccountModule, DebitCardModule, CreditCardModule, CustomerSupportModule, CommissionModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
