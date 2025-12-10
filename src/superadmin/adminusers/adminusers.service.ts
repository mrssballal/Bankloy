// import { Injectable, NotFoundException } from '@nestjs/common';
// import { CreateUserDto } from './dtos/createAgentUserDto';
// import { InjectRepository } from '@nestjs/typeorm';
// import { User } from 'src/users/entity/user.entity';
// import { Repository } from 'typeorm';
// import { Bank } from '../banks/entity/bank.entity';
// import { UpdateUserDto } from './dtos/updateAgentUserDto';

// @Injectable()
// export class AdminusersService {

//     constructor(
//         @InjectRepository(User) private readonly userRepo: Repository<User>,
//         @InjectRepository(Bank) private readonly bankRepo: Repository<Bank>,
//     ) { }

//     async create(createUserDto: CreateUserDto): Promise<User> {
//         const user = this.userRepo.create(createUserDto);

//         if (createUserDto.role === 'institute' && createUserDto.bank_id) {
//             const bank = await this.bankRepo.findOne({ where: { id: createUserDto.bank_id } });
//             if (!bank) throw new NotFoundException('Bank not found');
//             user.bank = bank;
//         }

//         return this.userRepo.save(user);
//     }

//     async findAll(): Promise<User[]> {
//         return this.userRepo.find({
//             where: { role: 'institute' },
//             relations: ['bank'],
//         });
//     }


//     async findOne(id: number): Promise<User> {
//         const user = await this.userRepo.findOne({ where: { id }, relations: ['bank'] });
//         if (!user) throw new NotFoundException('User not found');
//         return user;
//     }

//     async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
//         const user = await this.findOne(id);
//         Object.assign(user, updateUserDto);

//         if (updateUserDto.role === 'institute' && updateUserDto.bank_id) {
//             const bank = await this.bankRepo.findOne({ where: { id: updateUserDto.bank_id } });
//             if (!bank) throw new NotFoundException('Bank not found');
//             user.bank = bank;
//         } else if (updateUserDto.bank_id === null || updateUserDto.role !== 'institute') {
//             user.bank = null;
//         }

//         return this.userRepo.save(user);
//     }

//     async remove(id: number): Promise<void> {
//         const result = await this.userRepo.delete(id);
//         if (result.affected === 0) throw new NotFoundException('User not found');
//     }
// }

import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/entity/user.entity';
import { Bank } from '../banks/entity/bank.entity';
import { CreateUserDto } from './dtos/createAgentUserDto';
import { UpdateUserDto } from './dtos/updateAgentUserDto';

@Injectable()
export class AdminusersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<any> {
    try {
      const user = this.userRepo.create(createUserDto);

      if (createUserDto.role === 'institute' && createUserDto.bank_id) {
        const bank = await this.bankRepo.findOne({ where: { id: createUserDto.bank_id } });
        if (!bank) throw new NotFoundException('Bank not found');
        user.bank=bank;
        user.email_otp=111111;
        user.email_otp_used=false;
        user.email_otp_attempts=0;
      }
      else {
          throw new BadRequestException('Not a institute user');
      }
      console.log("works1")
      const saved = await this.userRepo.save(user);
      console.log("works2")
      return {
        message: 'institute user created successfully',
        data: saved,
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to create institute user', {
        cause: error,
      });
    }
  }

  async findAll(): Promise<any> {
    try {
      const users = await this.userRepo.find({
        where: { role: 'institute' },
        relations: ['bank'],
      });

      return {
        message: 'institute users fetched successfully',
        count: users.length,
        data: users,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch users', {
        cause: error,
      });
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      const user = await this.userRepo.findOne({ where: { id }, relations: ['bank'] });
      if (!user) throw new NotFoundException('User not found');

      return {
        message: 'User fetched successfully',
        ...user,
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch user', {
        cause: error,
      });
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<any> {
    try {
      const user = await this.findOne(id).then(res => res.data);

      Object.assign(user, updateUserDto);

      if (updateUserDto.role === 'institute' && updateUserDto.bank_id) {
        const bank = await this.bankRepo.findOne({ where: { id: updateUserDto.bank_id } });
        if (!bank) throw new NotFoundException('Bank not found');
        user.bank = bank;
      } else if (updateUserDto.bank_id === null || updateUserDto.role !== 'institute') {
        user.bank = null;
      }

      const updated = await this.userRepo.save(user);

      return {
        message: 'User updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update user', {
        cause: error,
      });
    }
  }

  async remove(id: string): Promise<any> {
    try {
      const result = await this.userRepo.delete(id);
      if (result.affected === 0) throw new NotFoundException('User not found');

      return {
        message: 'User deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete user', {
        cause: error,
      });
    }
  }
}
