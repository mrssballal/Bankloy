import { BadRequestException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoanType } from '../entity/loanType.entity';
import { CreateLoanTypeDto } from '../dto/createLoanTypeDto';

@Injectable()
export class LoantypeService {
  constructor(
    @InjectRepository(LoanType)
    private readonly repo: Repository<LoanType>,
  ) { }

  async create(dto: CreateLoanTypeDto) {
    try {
      const existing = await this.repo.findOne({ where: { name: dto.name } });
      if (existing) throw new BadRequestException('Loan type already exists');

      const loanType = this.repo.create(dto);
      const saved = await this.repo.save(loanType);
      return {
        message: 'Loan type created successfully',
        data: saved,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create loan type', {
        cause: error,
      });
    }
  }


  async uploadTypes() {
    try {
      const vehicleLoanTypes = [
        "Auto Loan",
      ];
      const otherLoanTypes = [
        "Business Loan",
        "Car Loan",
        "Credit Facilities",
        "Education Loan",
        "Environmental Loan",
        "Home Loan",
        "Personal Loan"
      ];
      otherLoanTypes.map(async (item) => {
        const loanType = this.repo.create({ name: item });
        const saved = await this.repo.save(loanType);
      })
      vehicleLoanTypes.map(async (item) => {
        const loanType = this.repo.create({ name: item, isMotorLoan: true });
        const saved = await this.repo.save(loanType);
      })
      return {
        message: 'Loan type uploaded successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create loan type', {
        cause: error,
      });
    }
  }


  async findAll() {
    try {
      const types = await this.repo.find();
      return {
        message: 'Loan types fetched successfully',
        count: types.length,
        data: types,
      };
    } catch (error) {
      console.log(error)
      throw new InternalServerErrorException('Failed to fetch loan types', {
        cause: error,
      });
    }
  }

  async findOne(id: string) {
    try {
      const type = await this.repo.findOne({ where: { id } });
      if (!type) throw new NotFoundException('Loan type not found');
      return {
        message: 'Loan type fetched successfully',
        data: type,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch loan type', {
        cause: error,
      });
    }
  }

  async update(id: string, dto: CreateLoanTypeDto) {
    try {
      const type = await this.repo.findOne({ where: { id } });
      if (!type) throw new NotFoundException('Loan type not found');

      Object.assign(type, dto);
      const updated = await this.repo.save(type);

      return {
        message: 'Loan type updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update loan type', {
        cause: error,
      });
    }
  }

  async remove(id: string) {
    try {
      const result = await this.repo.delete(id);
      if (result.affected === 0) throw new NotFoundException('Loan type not found');
      return {
        message: 'Loan type deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete loan type', {
        cause: error,
      });
    }
  }
}
