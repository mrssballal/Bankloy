// import { BadRequestException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { Bank } from './entity/bank.entity';

// @Injectable()
// export class BanksService {
//     constructor(
//     @InjectRepository(Bank)
//     private bankRepository: Repository<Bank>,
//   ) {}

//   async create(bank_name: string,type:string): Promise<Bank> {
//     try {
//       const existing = await this.bankRepository.findOne({ where: { bank_name } });
//       if (existing) {
//         throw new BadRequestException('Bank already exists');
//       }

//       const bank = this.bankRepository.create({ bank_name ,type});
//       return await this.bankRepository.save(bank);
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Bank creation failed', { cause: error });
//     }
//   }

//   async findAll(): Promise<Bank[]> {
//     try {
//       return await this.bankRepository.find();
//     } catch (error) {
//       throw new InternalServerErrorException('Failed to retrieve banks', { cause: error });
//     }
//   }

//   async findOne(id: number): Promise<Bank> {
//     try {
//       const bank = await this.bankRepository.findOneBy({ id });
//       if (!bank) {
//         throw new NotFoundException(`Bank with ID ${id} not found`);
//       }
//       return bank;
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to find bank', { cause: error });
//     }
//   }

//   async update(id: number, bank_name: string,type:string): Promise<Bank> {
//     try {
//       const bank = await this.findOne(id); // already throws 404 if not found
//       bank.bank_name = bank_name;
//       bank.type = type;
//       return await this.bankRepository.save(bank);
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to update bank', { cause: error });
//     }
//   }

//   async remove(id: number): Promise<{ message: string }> {
//     try {
//       const result = await this.bankRepository.delete(id);
//       if (result.affected === 0) {
//         throw new NotFoundException(`Bank with ID ${id} not found`);
//       }
//       return { message: 'Bank deleted successfully' };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to delete bank', { cause: error });
//     }
//   }
// }


import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bank } from './entity/bank.entity';
import { CreateBankDto } from './dtos/createBankDto';

@Injectable()
export class BanksService {
  constructor(
    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>,
  ) { }

  // async create(bank_name: string, type: string): Promise<any> {
  //   try {
  //     const existing = await this.bankRepo.findOne({ where: { bank_name } });
  //     if (existing) {
  //       throw new BadRequestException('Bank already exists');
  //     }

  //     const bank = this.bankRepo.create({ bank_name, type });
  //     const saved = await this.bankRepo.save(bank);

  //     return {
  //       message: 'Bank created successfully',
  //       data: saved,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Bank creation failed', {
  //       cause: error,
  //     });
  //   }
  // }

  async create(createBankDto: CreateBankDto): Promise<any> {
    try {
      const { bank_name, bank_name_khr, type, type_khr } = createBankDto;

      const existing = await this.bankRepo.findOne({ where: { bank_name } });
      if (existing) {
        throw new BadRequestException('Bank already exists');
      }

      const bank = this.bankRepo.create({
        bank_name,
        bank_name_khr,
        type,
        type_khr
      });
      const saved = await this.bankRepo.save(bank);

      return {
        message: 'Bank created successfully',
        data: saved,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Bank creation failed', {
        cause: error,
      });
    }
  }

  async findAll(): Promise<any> {
    try {
      const banks = await this.bankRepo.find();
      return {
        message: 'Banks fetched successfully',
        count: banks.length,
        data: banks,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve banks', {
        cause: error,
      });
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      const bank = await this.bankRepo.findOneBy({ id });
      if (!bank) {
        throw new NotFoundException(`Bank with ID ${id} not found`);
      }
      return {
        message: 'Bank fetched successfully',
        data: bank,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to find bank', {
        cause: error,
      });
    }
  }

  // async update(id: number, bank_name: string, type: string): Promise<any> {
  //   try {
  //     const { data: bank } = await this.findOne(id);

  //     bank.bank_name = bank_name;
  //     bank.type = type;

  //     const updated = await this.bankRepo.save(bank);
  //     return {
  //       message: 'Bank updated successfully',
  //       data: updated,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to update bank', {
  //       cause: error,
  //     });
  //   }
  // }

  async update(id: string, updateBankDto: Partial<CreateBankDto>): Promise<any> {
    try {
        const { data: bank } = await this.findOne(id);

        const { bank_name, bank_name_khr, type, type_khr } = updateBankDto;

        // Update fields only if provided
        if (bank_name !== undefined) {
            bank.bank_name = bank_name;
        }
        if (bank_name_khr !== undefined) {
            bank.bank_name_khr = bank_name_khr;
        }
        if (type !== undefined) {
            bank.type = type;
        }
        if (type_khr !== undefined) {
            bank.type_khr = type_khr;
        }

        const updated = await this.bankRepo.save(bank);
        return {
            message: 'Bank updated successfully',
            data: updated,
        };
    } catch (error) {
        if (error instanceof HttpException) throw error;
        throw new InternalServerErrorException('Failed to update bank', {
            cause: error,
        });
    }
}


  async remove(id: string): Promise<any> {
    try {
      const result = await this.bankRepo.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException(`Bank with ID ${id} not found`);
      }

      return {
        message: 'Bank deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete bank', {
        cause: error,
      });
    }
  }
}
