import { Module } from '@nestjs/common';
import { DocumentCollectionController } from './document-collection.controller';
import { DocumentCollectionService } from './document-collection.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepositRate } from 'src/deposits/entity/deposits.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { User } from 'src/users/entity/user.entity';
import { DocumentCollection } from './entity/documentcollection.entity';
import { NotificationModule } from 'src/notification/notification.module';
import { Lead } from 'src/leads/entity/leads.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  controllers: [DocumentCollectionController],
  providers: [DocumentCollectionService],
  imports: [TypeOrmModule.forFeature([DocumentCollection,Lead,User]),NotificationModule,AuthModule]
})
export class DocumentCollectionModule { }
