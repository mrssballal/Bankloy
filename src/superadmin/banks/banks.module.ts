import { Module } from '@nestjs/common';
import { BanksController } from './banks.controller';
import { BanksService } from './banks.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bank } from './entity/bank.entity';

@Module({
  controllers: [BanksController],
  providers: [BanksService],
  imports:[
TypeOrmModule.forFeature([Bank])
  ]
})
export class BanksModule {}
