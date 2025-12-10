import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from './entity/loan.entity';
import { LoanType } from './entity/loanType.entity';
import { LoantypeService } from './loantype/loantype.service';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Module({
  controllers: [LoansController],
  providers: [LoansService, LoantypeService],
  imports:[TypeOrmModule.forFeature([Loan,LoanType,Bank])]
})
export class LoansModule {}
