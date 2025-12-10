import { Module } from '@nestjs/common';
import { CustomerSupportController } from './customer-support.controller';
import { CustomerSupportService } from './customer-support.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from './entity/ticket.entity';
import { NotificationModule } from 'src/notification/notification.module';
import { Notification } from 'src/notification/entity/notification.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports:[TypeOrmModule.forFeature([Ticket]),NotificationModule,AuthModule],
  controllers: [CustomerSupportController],
  providers: [CustomerSupportService]
})
export class CustomerSupportModule {}
