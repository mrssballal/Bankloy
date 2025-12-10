import { Module } from '@nestjs/common';
import { BusinessAccountController } from './business-account.controller';
import { BusinessAccountService } from './business-account.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessAccountInfo } from './entity/business-account.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Module({
  controllers: [BusinessAccountController],
  providers: [BusinessAccountService],
  imports:[
    TypeOrmModule.forFeature([BusinessAccountInfo,Bank])
  ]
})
export class BusinessAccountModule {}
