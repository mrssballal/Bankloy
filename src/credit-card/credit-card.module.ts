import { Module } from '@nestjs/common';
import { CreditCardController } from './credit-card.controller';
import { CreditCardService } from './credit-card.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreditCard } from './entity/creditCard.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Module({
  controllers: [CreditCardController],
  providers: [CreditCardService],
  imports:[TypeOrmModule.forFeature([CreditCard,Bank])]
})
export class CreditCardModule {}
