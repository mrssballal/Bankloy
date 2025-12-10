import { Module } from '@nestjs/common';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from './entity/leads.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { User } from 'src/users/entity/user.entity';
import { NotificationModule } from 'src/notification/notification.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  controllers: [LeadsController],
  providers: [LeadsService],
  imports:[TypeOrmModule.forFeature([Lead,User]),
TypeOrmModule.forFeature([Bank]),
NotificationModule,AuthModule]
})
export class LeadsModule {}
