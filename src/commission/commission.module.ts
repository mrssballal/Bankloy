import { Module } from '@nestjs/common';
import { CommissionController } from './commission.controller';
import { CommissionService } from './commission.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entity/user.entity';
import { Lead } from 'src/leads/entity/leads.entity';

@Module({
  controllers: [CommissionController],
  providers: [CommissionService],
  imports:[TypeOrmModule.forFeature([User,Lead])]
})
export class CommissionModule {}
