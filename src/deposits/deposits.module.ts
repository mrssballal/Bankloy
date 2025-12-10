import { Module } from '@nestjs/common';
import { DepositsController } from './deposits.controller';
import { DepositsService } from './deposits.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepositRate } from './entity/deposits.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Module({
  controllers: [DepositsController],
  providers: [DepositsService],
  imports:[TypeOrmModule.forFeature([DepositRate]),TypeOrmModule.forFeature([Bank])]
})
export class DepositsModule {}
