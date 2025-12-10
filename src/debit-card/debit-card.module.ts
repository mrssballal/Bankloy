import { Module } from '@nestjs/common';
import { DebitCardController } from './debit-card.controller';
import { DebitCardService } from './debit-card.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DebitCard } from './entity/debitCard.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Module({
  controllers: [DebitCardController],
  providers: [DebitCardService],
  imports:[TypeOrmModule.forFeature([DebitCard,Bank])]
})
export class DebitCardModule {}
