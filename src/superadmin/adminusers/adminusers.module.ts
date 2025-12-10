import { Module } from '@nestjs/common';
import { AdminusersController } from './adminusers.controller';
import { AdminusersService } from './adminusers.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entity/user.entity';
import { Bank } from '../banks/entity/bank.entity';

@Module({
  controllers: [AdminusersController],
  providers: [AdminusersService],
  imports:[TypeOrmModule.forFeature([User]),
TypeOrmModule.forFeature([Bank])]
})
export class AdminusersModule {}
