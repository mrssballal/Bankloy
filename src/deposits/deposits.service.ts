import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { CreateDepositRateDto } from './dto/createDepositRateDto';
import { UpdateDepositRateDto } from './dto/updateDepositRateDto';
import { DepositRate } from './entity/deposits.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import * as XLSX from 'xlsx';
import * as path from 'path';

@Injectable()
export class DepositsService {
  constructor(
    @InjectRepository(DepositRate)
    private readonly repo: Repository<DepositRate>,

    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>,
  ) { }
  // async create(dto: CreateDepositRateDto): Promise<any> {
  //   try {
  //     // Validate bank
  //     const bank = await this.bankRepo.findOne({ where: { id: dto.bank_id } });
  //     if (!bank) throw new NotFoundException('Bank not found');

  //     const rate = this.repo.create({ ...dto, bank });
  //     const saved = await this.repo.save(rate);

  //     return {
  //       message: 'Deposit rate created successfully',
  //       data: saved,
  //     };
  //   } catch (error) {
  //     throw new InternalServerErrorException('Failed to create deposit rate', {
  //       cause: error,
  //     });
  //   }
  // }

  async create(dto: CreateDepositRateDto): Promise<any> {
    try {
      // Validate bank
      const bank = await this.bankRepo.findOne({ where: { id: dto.bank_id } });
      if (!bank) throw new NotFoundException('Bank not found');

      // Destructure commission fields and bank_id
      const {
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...depositData
      } = dto;

      // Build commission object if any commission field is provided
      const commissionData = (
        commission !== undefined ||
        commission_type !== undefined ||
        commission_part_time !== undefined ||
        commission_type_part_time !== undefined
      ) ? {
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
      } : undefined;

      const rate = this.repo.create({
        ...depositData,
        commission: commissionData,
        bank
      });
      const saved = await this.repo.save(rate);

      return {
        message: 'Deposit rate created successfully',
        data: saved,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create deposit rate', {
        cause: error,
      });
    }
  }

  // async findAll(bank_id:number): Promise<any> {
  //   try {
  //     const rates = await this.repo.find({
  //       where: { bank: { id: bank_id } },
  //       relations: ['bank'],
  //     });
  //     return {
  //       message: 'Deposit rates fetched successfully',
  //       count: rates.length,
  //       data: rates,
  //     };
  //   } catch (error) {
  //     throw new InternalServerErrorException('Failed to fetch deposit rates', {
  //       cause: error,
  //     });
  //   }
  // }

  async findAll(bank_id?: string): Promise<any> {
    try {
      const rates = await this.repo.find({
        where: bank_id ? { bank: { id: bank_id } } : {},
        relations: ['bank'],
      });

      return {
        message: bank_id
          ? 'Deposit rates fetched successfully for the bank'
          : 'All deposit rates fetched successfully',
        count: rates.length,
        data: rates,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch deposit rates', {
        cause: error,
      });
    }
  }


  // async findOne(id: string): Promise<any> {
  //   try {
  //     const rate = await this.repo.findOne({
  //       where: { id },
  //       relations: ['bank'],
  //     });
  //     if (!rate) throw new NotFoundException('Deposit rate not found');

  //     return {
  //       message: 'Deposit rate fetched successfully',
  //       data: rate,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch deposit rate', {
  //       cause: error,
  //     });
  //   }
  // }

  async findOne(id: string, language: string = "ENG"): Promise<any> {
    try {
        // Escape ID for SQL injection prevention
        const escapedId = id.replace(/'/g, "''");

        const query = `
            SELECT 
                deposit_rate.id,
                deposit_rate.currency_type_khr,
                deposit_rate.deposite_type_khr,
                deposit_rate.one_month_khr,
                deposit_rate.two_months_khr,
                deposit_rate.three_months_khr,
                deposit_rate.four_months_khr,
                deposit_rate.five_months_khr,
                deposit_rate.six_months_khr,
                deposit_rate.seven_months_khr,
                deposit_rate.eight_months_khr,
                deposit_rate.nine_months_khr,
                deposit_rate.ten_months_khr,
                deposit_rate.eleven_months_khr,
                deposit_rate.twelve_months_khr,
                deposit_rate.eighteen_months_khr,
                deposit_rate.twenty_four_months_khr,
                deposit_rate.thirty_six_months_khr,
                deposit_rate.forty_eight_months_khr,
                deposit_rate.sixty_months_khr,
                deposit_rate.currency_type,
                deposit_rate.deposite_type,
                deposit_rate.one_month,
                deposit_rate.two_months,
                deposit_rate.three_months,
                deposit_rate.four_months,
                deposit_rate.five_months,
                deposit_rate.six_months,
                deposit_rate.seven_months,
                deposit_rate.eight_months,
                deposit_rate.nine_months,
                deposit_rate.ten_months,
                deposit_rate.eleven_months,
                deposit_rate.twelve_months,
                deposit_rate.eighteen_months,
                deposit_rate.twenty_four_months,
                deposit_rate.thirty_six_months,
                deposit_rate.forty_eight_months,
                deposit_rate.sixty_months,
                deposit_rate.commission,
                deposit_rate.created_at,
                deposit_rate.updated_at,
                deposit_rate.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.bank_name_khr as bank_name_khr,
                bank.type as bank_type,
                bank.type_khr as bank_type_khr
            FROM deposit_rate 
            INNER JOIN bank ON bank.id = deposit_rate.bank_id
            WHERE deposit_rate.id = '${escapedId}'
            LIMIT 1
        `;

        const result = await this.repo.manager.query(query);

        if (!result || result.length === 0) {
            throw new NotFoundException('Deposit rate not found');
        }

        return {
            message: 'Deposit rate fetched successfully',
            data: result[0],
        };
    } catch (error) {
        if (error instanceof HttpException) throw error;
        throw new InternalServerErrorException('Failed to fetch deposit rate', { cause: error });
    }
}


  // async update(id: number, dto: UpdateDepositRateDto): Promise<any> {
  //   try {
  //     const rate = await this.repo.findOne({ where: { id } });
  //     if (!rate) throw new NotFoundException('Deposit rate not found');

  //     if (dto.bank_id) {
  //       const bank = await this.bankRepo.findOne({ where: { id: dto.bank_id } });
  //       if (!bank) throw new NotFoundException('Bank not found');
  //       rate.bank = bank;
  //     }

  //     Object.assign(rate, dto);
  //     const updated = await this.repo.save(rate);

  //     return {
  //       message: 'Deposit rate updated successfully',
  //       data: updated,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to update deposit rate', {
  //       cause: error,
  //     });
  //   }
  // }

  async update(id: string, dto: UpdateDepositRateDto): Promise<any> {
    try {
      const rate = await this.repo.findOne({ where: { id } });
      if (!rate) throw new NotFoundException('Deposit rate not found');

      if (dto.bank_id) {
        const bank = await this.bankRepo.findOne({ where: { id: dto.bank_id } });
        if (!bank) throw new NotFoundException('Bank not found');
        rate.bank = bank;
      }

      // Destructure commission fields and bank_id
      const {
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        bank_id,
        ...depositData
      } = dto;

      // Update regular fields
      Object.assign(rate, depositData);

      // Handle commission object update (merge with existing)
      if (commission !== undefined || commission_type !== undefined ||
        commission_part_time !== undefined || commission_type_part_time !== undefined) {

        rate.commission = {
          commission: commission ?? rate.commission?.commission,
          commission_type: commission_type ?? rate.commission?.commission_type,
          commission_part_time: commission_part_time ?? rate.commission?.commission_part_time,
          commission_type_part_time: commission_type_part_time ?? rate.commission?.commission_type_part_time,
        };
      }

      const updated = await this.repo.save(rate);

      return {
        message: 'Deposit rate updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update deposit rate', {
        cause: error,
      });
    }
  }

  async remove(id: string): Promise<any> {
    try {
      const result = await this.repo.delete(id);
      if (result.affected === 0) throw new NotFoundException('Deposit rate not found');

      return {
        message: 'Deposit rate deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete deposit rate', {
        cause: error,
      });
    }
  }

  async uploadDepositeData(): Promise<any> {
    try {
      console.log("Starting deposit rates upload");

      const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
      const workbook = XLSX.readFile(absolutePath);

      const sheetName = "Sheet8"; // Update this to your actual sheet name
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) {
        throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
      }

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

      let missingBanks = [];
      let processedRecords = [];

      for (const item of jsonData) {
        const typedItem = item as any;

        const bankName = typedItem["Bank"];
        console.log(bankName);
        if (!bankName) {
          continue;
        }

        const bank = await this.bankRepo.findOne({
          where: {
            bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
              name: bankName.toString().trim(),
            }),
          },
        });

        if (!bank) {
          missingBanks.push(bankName as never);
          continue;
        }

        const depositRate = this.repo.create({
          currency_type: typedItem["Currency"]?.toString() || "",
          deposite_type: typedItem["Type"]?.toString() || "",
          one_month: typedItem["1 Month"]?.toString() || null,
          two_months: typedItem["2 Months"]?.toString() || null,
          three_months: typedItem["3 Months"]?.toString() || null,
          four_months: typedItem["4 Months"]?.toString() || null,
          five_months: typedItem["5 Months"]?.toString() || null,
          six_months: typedItem["6 Months"]?.toString() || null,
          seven_months: typedItem["7 Months"]?.toString() || null,
          eight_months: typedItem["8 Months"]?.toString() || null,
          nine_months: typedItem["9 Months"]?.toString() || null,
          ten_months: typedItem["10 Months"]?.toString() || null,
          eleven_months: typedItem["11 Months"]?.toString() || null,
          twelve_months: typedItem["12 Months"]?.toString() || null,
          eighteen_months: typedItem["18 Months"]?.toString() || null,
          twenty_four_months: typedItem["24 Months"]?.toString() || null,
          thirty_six_months: typedItem["36 Months"]?.toString() || null,
          forty_eight_months: typedItem["48 Month"]?.toString() || null,
          sixty_months: typedItem["60 Months"]?.toString() || null,
          bank: { id: bank.id },
        });

        console.log(depositRate);
        processedRecords.push(depositRate as never);
      }

      if (processedRecords.length > 0) {
        await this.repo.save(processedRecords);
      }

      return {
        message: "Deposit rates upload successful",
        processedCount: processedRecords.length,
        missingBanks: missingBanks,
        totalRecords: jsonData.length,
      };

    } catch (error) {
      console.error("Upload error:", error);
      throw new InternalServerErrorException('Failed to upload deposit rates', {
        cause: error,
      });
    }
  }

  // async findAllDepositRates(
  //   sortBy: string = "one_month",
  //   sortOrder: string = "DESC",
  //   page: number = 1,
  //   limit: number = 10,
  //   language:string,
  //   deposite_type: string = "maturity",
  //   currency_type: string = "USD",
  //   amount: string = "0"
  // ): Promise<any> {
  //   try {
  //     const validSortColumns = [
  //       'one_month',
  //       'two_months',
  //       'three_months',
  //       'four_months',
  //       'five_months',
  //       'six_months',
  //       'seven_months',
  //       'eight_months',
  //       'nine_months',
  //       'ten_months',
  //       'eleven_months',
  //       'twelve_months',
  //       'eighteen_months',
  //       'twenty_four_months',
  //       'thirty_six_months',
  //       'forty_eight_months',
  //       'sixty_months',
  //     ];

  //     // Validate sortBy column
  //     if (!validSortColumns.includes(sortBy)) {
  //       sortBy = 'one_month';
  //     }

  //     const offset = (page - 1) * limit;

  //     // Build WHERE conditions dynamically
  //     let whereConditions = [];
  //     let parameters = [];
  //     let countParameters = [];

  //     if (deposite_type && deposite_type.trim() !== '') {
  //       whereConditions.push('depositRate.deposite_type = ?' as never);
  //       parameters.push(deposite_type.trim() as never);
  //       countParameters.push(deposite_type.trim() as never);
  //     }

  //     if (currency_type && currency_type.trim() !== '') {
  //       whereConditions.push('depositRate.currency_type = ?' as never);
  //       parameters.push(currency_type.trim() as never);
  //       countParameters.push(currency_type.trim() as never);
  //     }

  //     const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

  //     // Main query with proper parameter binding
  //     const query = `
  //     SELECT 
  //       depositRate.*,
  //       bank.bank_name,
  //       bank.id as bank_id
  //     FROM deposit_rate depositRate
  //     LEFT JOIN bank bank ON depositRate.bank_id = bank.id
  //     ${whereClause}
  //     ORDER BY
  //       CASE 
  //         WHEN depositRate.${sortBy} IS NULL 
  //           OR depositRate.${sortBy} = '-' 
  //           OR depositRate.${sortBy} = 'N/A' 
  //           OR depositRate.${sortBy} = '' 
  //         THEN 1 
  //         ELSE 0 
  //       END ASC,
  //       CAST(
  //         CASE 
  //           WHEN depositRate.${sortBy} IS NULL 
  //             OR depositRate.${sortBy} = '-' 
  //             OR depositRate.${sortBy} = 'N/A' 
  //             OR depositRate.${sortBy} = '' 
  //           THEN NULL
  //           ELSE REPLACE(REPLACE(depositRate.${sortBy}, '%', ''), ' ', '') 
  //         END 
  //         AS DECIMAL(10,2)
  //       ) ${sortOrder}
  //     LIMIT ? OFFSET ?
  //   `;

  //     // Count query
  //     const countQuery = `
  //     SELECT COUNT(*) as total
  //     FROM deposit_rate depositRate
  //     ${whereClause}
  //   `;

  //     // Add limit and offset to main query parameters
  //     parameters.push(limit as never, offset as never);

  //     // Execute queries
  //     const [depositRates, countResult] = await Promise.all([
  //       this.repo.query(query, parameters),
  //       this.repo.query(countQuery, countParameters)
  //     ]);

  //     const total = parseInt(countResult[0]?.total || '0');

  //     // Helper functions for interest calculation
  //     const parseRate = (rateStr: string): number => {
  //       if (!rateStr || rateStr === '-' || rateStr === 'N/A' || rateStr.trim() === '') {
  //         return 0;
  //       }
  //       // Remove % symbol and any spaces, then convert to number
  //       const cleanStr = rateStr.replace(/%/g, '').replace(/\s/g, '').trim();
  //       const numVal = parseFloat(cleanStr);
  //       return isNaN(numVal) ? 0 : numVal / 100;
  //     };

  //     const calculateSimpleInterest = (principal: number, rate: number, timeInYears: number): number => {
  //       return principal * rate * timeInYears;
  //     };

  //     const calculateCompoundInterest = (principal: number, rate: number, timeInYears: number): number => {
  //       const monthlyRate = rate / 12;
  //       const totalMonths = timeInYears * 12;
  //       return principal * Math.pow(1 + monthlyRate, totalMonths) - principal;
  //     };

  //     // Process each deposit rate record and calculate interest only for sortBy column
  //     const principal = amount ? parseFloat(amount) : 0;
  //     const processedData = depositRates.map(item => {
  //       let calculatedInterest: any = {
  //         rate: 'N/A',
  //         interestEarned: 0,
  //         maturityAmount: principal,
  //         principal: principal,
  //         timeInMonths: 0,
  //         interestType: 'N/A'
  //       };

  //       if (principal > 0 && sortBy && validSortColumns.includes(sortBy)) {
  //         // Map sortBy to months
  //         const monthsMap: Record<string, number> = {
  //           'one_month': 1,
  //           'two_months': 2,
  //           'three_months': 3,
  //           'four_months': 4,
  //           'five_months': 5,
  //           'six_months': 6,
  //           'seven_months': 7,
  //           'eight_months': 8,
  //           'nine_months': 9,
  //           'ten_months': 10,
  //           'eleven_months': 11,
  //           'twelve_months': 12,
  //           'eighteen_months': 18,
  //           'twenty_four_months': 24,
  //           'thirty_six_months': 36,
  //           'forty_eight_months': 48,
  //           'sixty_months': 60
  //         };

  //         const months = monthsMap[sortBy];
  //         const rateStr = item[sortBy];
  //         const rate = parseRate(rateStr);

  //         if (rate > 0 && months) {
  //           const timeInYears = months / 12;
  //           let interest = 0;

  //           // Determine if it's maturity (simple) or monthly compounding
  //           const isMaturityType = item.deposite_type?.toLowerCase().includes('maturity') ||
  //             item.deposite_type?.toLowerCase().includes('fixed');

  //           if (isMaturityType) {
  //             // Simple interest for maturity/fixed deposits
  //             interest = calculateSimpleInterest(principal, rate, timeInYears);
  //           } else {
  //             // Compound interest for other types (monthly compounding)
  //             interest = calculateCompoundInterest(principal, rate, timeInYears);
  //           }

  //           const maturityAmount = principal + interest;

  //           calculatedInterest = {
  //             rate: rateStr,
  //             interestEarned: parseFloat(interest.toFixed(2)),
  //             maturityAmount: parseFloat(maturityAmount.toFixed(2)),
  //             principal: principal,
  //             timeInMonths: months,
  //             interestType: isMaturityType ? 'Simple' : 'Compound'
  //           };
  //         } else {
  //           calculatedInterest = {
  //             rate: rateStr || 'N/A',
  //             interestEarned: 0,
  //             maturityAmount: principal,
  //             principal: principal,
  //             timeInMonths: months || 0,
  //             interestType: 'N/A'
  //           };
  //         }
  //       }

  //       // Create bank object to match the expected structure
  //       const bankObj = {
  //         id: item.bank_id,
  //         bank_name: item.bank_name
  //       };

  //       return {
  //         ...item,
  //         bank: bankObj,
  //         calculatedInterest,
  //         inputAmount: principal,
  //         sortedBy: sortBy
  //       };
  //     });

  //     return {
  //       data: processedData,
  //       pagination: {
  //         page: Number(page),
  //         limit: Number(limit),
  //         total,
  //         totalPages: Math.ceil(total / limit),
  //       },
  //       sortBy: sortBy || 'one_month',
  //       sortOrder,
  //       filters: {
  //         deposite_type: deposite_type || null,
  //         currency_type: currency_type || null,
  //         amount: amount || null,
  //       },
  //     };

  //   } catch (error) {
  //     console.error('Error fetching deposit rates:', error);
  //     throw new InternalServerErrorException('Failed to fetch deposit rates');
  //   }
  // }

  // async findAllDepositRatesForAdmin(
  //   page: number = 1,
  //   limit: number = 10,
  //   language:string,
  //   deposite_type?: string,
  //   currency_type?: string,
  //   amount?: string,
  //   bank_id?: string,
  //   sortOrder: string = "DESC"
  // ): Promise<any> {
  //   try {
  //     const validSortColumns = [
  //       'one_month',
  //       'two_months',
  //       'three_months',
  //       'four_months',
  //       'five_months',
  //       'six_months',
  //       'seven_months',
  //       'eight_months',
  //       'nine_months',
  //       'ten_months',
  //       'eleven_months',
  //       'twelve_months',
  //       'eighteen_months',
  //       'twenty_four_months',
  //       'thirty_six_months',
  //       'forty_eight_months',
  //       'sixty_months',
  //     ];

  //     const offset = (page - 1) * limit;

  //     // Build WHERE conditions dynamically
  //     let whereConditions = [];
  //     let parameters = [];
  //     let countParameters = [];

  //     if (deposite_type && deposite_type.trim() !== '') {
  //       whereConditions.push('depositRate.deposite_type = ?' as never);
  //       parameters.push(deposite_type.trim() as never);
  //       countParameters.push(deposite_type.trim() as never);
  //     }

  //     if (bank_id) {
  //       whereConditions.push('bank_id = ?' as never);
  //       parameters.push(bank_id as never);
  //       countParameters.push(bank_id as never);
  //     }

  //     if (currency_type && currency_type.trim() !== '') {
  //       whereConditions.push('depositRate.currency_type = ?' as never);
  //       parameters.push(currency_type.trim() as never);
  //       countParameters.push(currency_type.trim() as never);
  //     }

  //     const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

  //     // Main query without ORDER BY sortBy column since we're showing all
  //     const query = `
  //     SELECT 
  //       depositRate.*,
  //       bank.bank_name,
  //       bank.id as bank_id
  //     FROM deposit_rate depositRate
  //     LEFT JOIN bank bank ON depositRate.bank_id = bank.id
  //     ${whereClause}
  //     ORDER BY depositRate.created_at ${sortOrder}
  //     LIMIT ? OFFSET ?
  //   `;

  //     // Count query
  //     const countQuery = `
  //     SELECT COUNT(*) as total
  //     FROM deposit_rate depositRate
  //     ${whereClause}
  //   `;

  //     // Add limit and offset to main query parameters
  //     parameters.push(limit as never, offset as never);

  //     // Execute queries
  //     const [depositRates, countResult] = await Promise.all([
  //       this.repo.query(query, parameters),
  //       this.repo.query(countQuery, countParameters)
  //     ]);

  //     const total = parseInt(countResult[0]?.total || '0');

  //     // Helper functions for interest calculation
  //     const parseRate = (rateStr: string): number => {
  //       if (!rateStr || rateStr === '-' || rateStr === 'N/A' || rateStr.trim() === '') {
  //         return 0;
  //       }
  //       const cleanStr = rateStr.replace(/%/g, '').replace(/\s/g, '').trim();
  //       const numVal = parseFloat(cleanStr);
  //       return isNaN(numVal) ? 0 : numVal / 100;
  //     };

  //     const calculateSimpleInterest = (principal: number, rate: number, timeInYears: number): number => {
  //       return principal * rate * timeInYears;
  //     };

  //     const calculateCompoundInterest = (principal: number, rate: number, timeInYears: number): number => {
  //       const monthlyRate = rate / 12;
  //       const totalMonths = timeInYears * 12;
  //       return principal * Math.pow(1 + monthlyRate, totalMonths) - principal;
  //     };

  //     // Map column names to months
  //     const monthsMap: Record<string, number> = {
  //       'one_month': 1,
  //       'two_months': 2,
  //       'three_months': 3,
  //       'four_months': 4,
  //       'five_months': 5,
  //       'six_months': 6,
  //       'seven_months': 7,
  //       'eight_months': 8,
  //       'nine_months': 9,
  //       'ten_months': 10,
  //       'eleven_months': 11,
  //       'twelve_months': 12,
  //       'eighteen_months': 18,
  //       'twenty_four_months': 24,
  //       'thirty_six_months': 36,
  //       'forty_eight_months': 48,
  //       'sixty_months': 60
  //     };

  //     // Process each deposit rate record and calculate interest for ALL months
  //     const principal = amount ? parseFloat(amount) : 0;
  //     const processedData = depositRates.map(item => {
  //       const calculatedInterests: Record<string, any> = {};

  //       // Determine if it's maturity (simple) or monthly compounding
  //       const isMaturityType = item.deposite_type?.toLowerCase().includes('maturity') ||
  //         item.deposite_type?.toLowerCase().includes('fixed');

  //       // Calculate interest for each time period
  //       validSortColumns.forEach(column => {
  //         const rateStr = item[column];
  //         const rate = parseRate(rateStr);
  //         const months = monthsMap[column];

  //         if (principal > 0 && rate > 0 && months) {
  //           const timeInYears = months / 12;
  //           let interest = 0;

  //           if (isMaturityType) {
  //             // Simple interest for maturity/fixed deposits
  //             interest = calculateSimpleInterest(principal, rate, timeInYears);
  //           } else {
  //             // Compound interest for other types (monthly compounding)
  //             interest = calculateCompoundInterest(principal, rate, timeInYears);
  //           }

  //           const maturityAmount = principal + interest;

  //           calculatedInterests[column] = {
  //             rate: rateStr,
  //             interestEarned: parseFloat(interest.toFixed(2)),
  //             maturityAmount: parseFloat(maturityAmount.toFixed(2)),
  //             principal: principal,
  //             timeInMonths: months,
  //             interestType: isMaturityType ? 'Simple' : 'Compound'
  //           };
  //         } else {
  //           calculatedInterests[column] = {
  //             rate: rateStr || 'N/A',
  //             interestEarned: 0,
  //             maturityAmount: principal,
  //             principal: principal,
  //             timeInMonths: months || 0,
  //             interestType: 'N/A'
  //           };
  //         }
  //       });

  //       // Create bank object to match the expected structure
  //       const bankObj = {
  //         id: item.bank_id,
  //         bank_name: item.bank_name
  //       };

  //       return {
  //         ...item,
  //         bank: bankObj,
  //         calculatedInterests, // Now contains all months data
  //         inputAmount: principal,
  //         interestType: isMaturityType ? 'Simple' : 'Compound'
  //       };
  //     });

  //     return {
  //       data: processedData,
  //       pagination: {
  //         page: Number(page),
  //         limit: Number(limit),
  //         total,
  //         totalPages: Math.ceil(total / limit),
  //       },
  //       sortOrder,
  //       filters: {
  //         deposite_type: deposite_type || null,
  //         currency_type: currency_type || null,
  //         amount: amount || null,
  //         bank_id: bank_id || null,
  //       },
  //     };

  //   } catch (error) {
  //     console.error('Error fetching deposit rates:', error);
  //     throw new InternalServerErrorException('Failed to fetch deposit rates');
  //   }
  // }

  async findAllDepositRates(
    sortBy: string = "one_month",
    sortOrder: string = "DESC",
    page: number = 1,
    limit: number = 10,
    language: string,
    deposite_type: string = "maturity",
    currency_type: string = "USD",
    amount: string = "0"
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';

      const validSortColumns = [
        'one_month',
        'two_months',
        'three_months',
        'four_months',
        'five_months',
        'six_months',
        'seven_months',
        'eight_months',
        'nine_months',
        'ten_months',
        'eleven_months',
        'twelve_months',
        'eighteen_months',
        'twenty_four_months',
        'thirty_six_months',
        'forty_eight_months',
        'sixty_months',
      ];

      // Validate sortBy column
      if (!validSortColumns.includes(sortBy)) {
        sortBy = 'one_month';
      }

      const offset = (page - 1) * limit;

      // Dynamic column names based on language
      const depositeTypeCol = isKhmer ? 'deposite_type_khr' : 'deposite_type';
      const currencyTypeCol = isKhmer ? 'currency_type_khr' : 'currency_type';
      const sortByCol = isKhmer ? `${sortBy}_khr` : sortBy;

      // Build WHERE conditions dynamically
      let whereConditions = [];
      let parameters = [];
      let countParameters = [];

      if (deposite_type && deposite_type.trim() !== '') {
        whereConditions.push(`depositRate.${depositeTypeCol} = ?` as never);
        parameters.push(deposite_type.trim() as never);
        countParameters.push(deposite_type.trim() as never);
      }

      if (currency_type && currency_type.trim() !== '') {
        whereConditions.push(`depositRate.${currencyTypeCol} = ?` as never);
        parameters.push(currency_type.trim() as never);
        countParameters.push(currency_type.trim() as never);
      }

      const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          depositRate.id,
          depositRate.currency_type_khr AS currency_type,
          depositRate.deposite_type_khr AS deposite_type,
          depositRate.one_month_khr AS one_month,
          depositRate.two_months_khr AS two_months,
          depositRate.three_months_khr AS three_months,
          depositRate.four_months_khr AS four_months,
          depositRate.five_months_khr AS five_months,
          depositRate.six_months_khr AS six_months,
          depositRate.seven_months_khr AS seven_months,
          depositRate.eight_months_khr AS eight_months,
          depositRate.nine_months_khr AS nine_months,
          depositRate.ten_months_khr AS ten_months,
          depositRate.eleven_months_khr AS eleven_months,
          depositRate.twelve_months_khr AS twelve_months,
          depositRate.eighteen_months_khr AS eighteen_months,
          depositRate.twenty_four_months_khr AS twenty_four_months,
          depositRate.thirty_six_months_khr AS thirty_six_months,
          depositRate.forty_eight_months_khr AS forty_eight_months,
          depositRate.sixty_months_khr AS sixty_months,
          depositRate.commission,
          depositRate.created_at,
          depositRate.updated_at,
          depositRate.bank_id AS deposit_rate_bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type,
          bank.id AS bank_id
        `
        : `
          depositRate.id,
          depositRate.currency_type,
          depositRate.deposite_type,
          depositRate.one_month,
          depositRate.two_months,
          depositRate.three_months,
          depositRate.four_months,
          depositRate.five_months,
          depositRate.six_months,
          depositRate.seven_months,
          depositRate.eight_months,
          depositRate.nine_months,
          depositRate.ten_months,
          depositRate.eleven_months,
          depositRate.twelve_months,
          depositRate.eighteen_months,
          depositRate.twenty_four_months,
          depositRate.thirty_six_months,
          depositRate.forty_eight_months,
          depositRate.sixty_months,
          depositRate.commission,
          depositRate.created_at,
          depositRate.updated_at,
          depositRate.bank_id,
          bank.bank_name,
          bank.id AS bank_id
        `;

      // Main query with proper parameter binding
      const query = `
      SELECT ${selectColumns}
      FROM deposit_rate depositRate
      LEFT JOIN bank bank ON depositRate.bank_id = bank.id
      ${whereClause}
      ORDER BY
        CASE 
          WHEN depositRate.${sortByCol} IS NULL 
            OR depositRate.${sortByCol} = '-' 
            OR depositRate.${sortByCol} = 'N/A' 
            OR depositRate.${sortByCol} = '' 
          THEN 1 
          ELSE 0 
        END ASC,
        CAST(
          CASE 
            WHEN depositRate.${sortByCol} IS NULL 
              OR depositRate.${sortByCol} = '-' 
              OR depositRate.${sortByCol} = 'N/A' 
              OR depositRate.${sortByCol} = '' 
            THEN NULL
            ELSE REPLACE(REPLACE(depositRate.${sortByCol}, '%', ''), ' ', '') 
          END 
          AS DECIMAL(10,2)
        ) ${sortOrder}
      LIMIT ? OFFSET ?
    `;

      // Count query
      const countQuery = `
      SELECT COUNT(*) AS total
      FROM deposit_rate depositRate
      ${whereClause}
    `;

      // Add limit and offset to main query parameters
      parameters.push(limit as never, offset as never);

      // Execute queries
      const [depositRates, countResult] = await Promise.all([
        this.repo.query(query, parameters),
        this.repo.query(countQuery, countParameters)
      ]);

      const total = parseInt(countResult[0]?.total || '0');

      // Helper functions for interest calculation
      const parseRate = (rateStr: string): number => {
        if (!rateStr || rateStr === '-' || rateStr === 'N/A' || rateStr.trim() === '') {
          return 0;
        }
        const cleanStr = rateStr.replace(/%/g, '').replace(/\s/g, '').trim();
        const numVal = parseFloat(cleanStr);
        return isNaN(numVal) ? 0 : numVal / 100;
      };

      const calculateSimpleInterest = (principal: number, rate: number, timeInYears: number): number => {
        return principal * rate * timeInYears;
      };

      const calculateCompoundInterest = (principal: number, rate: number, timeInYears: number): number => {
        const monthlyRate = rate / 12;
        const totalMonths = timeInYears * 12;
        return principal * Math.pow(1 + monthlyRate, totalMonths) - principal;
      };

      // Process each deposit rate record and calculate interest only for sortBy column
      const principal = amount ? parseFloat(amount) : 0;
      const processedData = depositRates.map(item => {
        let calculatedInterest: any = {
          rate: 'N/A',
          interestEarned: 0,
          maturityAmount: principal,
          principal: principal,
          timeInMonths: 0,
          interestType: 'N/A'
        };

        if (principal > 0 && sortBy && validSortColumns.includes(sortBy)) {
          // Map sortBy to months
          const monthsMap: Record<string, number> = {
            'one_month': 1,
            'two_months': 2,
            'three_months': 3,
            'four_months': 4,
            'five_months': 5,
            'six_months': 6,
            'seven_months': 7,
            'eight_months': 8,
            'nine_months': 9,
            'ten_months': 10,
            'eleven_months': 11,
            'twelve_months': 12,
            'eighteen_months': 18,
            'twenty_four_months': 24,
            'thirty_six_months': 36,
            'forty_eight_months': 48,
            'sixty_months': 60
          };

          const months = monthsMap[sortBy];
          const rateStr = item[sortBy];
          const rate = parseRate(rateStr);

          if (rate > 0 && months) {
            const timeInYears = months / 12;
            let interest = 0;

            const isMaturityType = item.deposite_type?.toLowerCase().includes('maturity') ||
              item.deposite_type?.toLowerCase().includes('fixed');

            if (isMaturityType) {
              interest = calculateSimpleInterest(principal, rate, timeInYears);
            } else {
              interest = calculateCompoundInterest(principal, rate, timeInYears);
            }

            const maturityAmount = principal + interest;

            calculatedInterest = {
              rate: rateStr,
              interestEarned: parseFloat(interest.toFixed(2)),
              maturityAmount: parseFloat(maturityAmount.toFixed(2)),
              principal: principal,
              timeInMonths: months,
              interestType: isMaturityType ? 'Simple' : 'Compound'
            };
          } else {
            calculatedInterest = {
              rate: rateStr || 'N/A',
              interestEarned: 0,
              maturityAmount: principal,
              principal: principal,
              timeInMonths: months || 0,
              interestType: 'N/A'
            };
          }
        }

        const bankObj = {
          id: item.bank_id,
          bank_name: item.bank_name
        };

        return {
          ...item,
          bank: bankObj,
          calculatedInterest,
          inputAmount: principal,
          sortedBy: sortBy
        };
      });

      return {
        data: processedData,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
        sortBy: sortBy || 'one_month',
        sortOrder,
        filters: {
          deposite_type: deposite_type || null,
          currency_type: currency_type || null,
          amount: amount || null,
        },
      };

    } catch (error) {
      console.error('Error fetching deposit rates:', error);
      throw new InternalServerErrorException('Failed to fetch deposit rates');
    }
  }

  async findAllDepositRatesForAdmin(
    page: number = 1,
    limit: number = 10,
    language: string,
    deposite_type?: string,
    currency_type?: string,
    amount?: string,
    bank_id?: string,
    sortOrder: string = "DESC"
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';

      const validSortColumns = [
        'one_month',
        'two_months',
        'three_months',
        'four_months',
        'five_months',
        'six_months',
        'seven_months',
        'eight_months',
        'nine_months',
        'ten_months',
        'eleven_months',
        'twelve_months',
        'eighteen_months',
        'twenty_four_months',
        'thirty_six_months',
        'forty_eight_months',
        'sixty_months',
      ];

      const offset = (page - 1) * limit;

      // Dynamic column names based on language
      const depositeTypeCol = isKhmer ? 'deposite_type_khr' : 'deposite_type';
      const currencyTypeCol = isKhmer ? 'currency_type_khr' : 'currency_type';

      // Build WHERE conditions dynamically
      let whereConditions = [];
      let parameters = [];
      let countParameters = [];

      if (deposite_type && deposite_type.trim() !== '') {
        whereConditions.push(`depositRate.${depositeTypeCol} = ?` as never);
        parameters.push(deposite_type.trim() as never);
        countParameters.push(deposite_type.trim() as never);
      }

      if (bank_id) {
        whereConditions.push('bank_id = ?' as never);
        parameters.push(bank_id as never);
        countParameters.push(bank_id as never);
      }

      if (currency_type && currency_type.trim() !== '') {
        whereConditions.push(`depositRate.${currencyTypeCol} = ?` as never);
        parameters.push(currency_type.trim() as never);
        countParameters.push(currency_type.trim() as never);
      }

      const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          depositRate.id,
          depositRate.currency_type_khr AS currency_type,
          depositRate.deposite_type_khr AS deposite_type,
          depositRate.one_month_khr AS one_month,
          depositRate.two_months_khr AS two_months,
          depositRate.three_months_khr AS three_months,
          depositRate.four_months_khr AS four_months,
          depositRate.five_months_khr AS five_months,
          depositRate.six_months_khr AS six_months,
          depositRate.seven_months_khr AS seven_months,
          depositRate.eight_months_khr AS eight_months,
          depositRate.nine_months_khr AS nine_months,
          depositRate.ten_months_khr AS ten_months,
          depositRate.eleven_months_khr AS eleven_months,
          depositRate.twelve_months_khr AS twelve_months,
          depositRate.eighteen_months_khr AS eighteen_months,
          depositRate.twenty_four_months_khr AS twenty_four_months,
          depositRate.thirty_six_months_khr AS thirty_six_months,
          depositRate.forty_eight_months_khr AS forty_eight_months,
          depositRate.sixty_months_khr AS sixty_months,
          depositRate.commission,
          depositRate.created_at,
          depositRate.updated_at,
          depositRate.bank_id AS deposit_rate_bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type,
          bank.id AS bank_id
        `
        : `
          depositRate.id,
          depositRate.currency_type,
          depositRate.deposite_type,
          depositRate.one_month,
          depositRate.two_months,
          depositRate.three_months,
          depositRate.four_months,
          depositRate.five_months,
          depositRate.six_months,
          depositRate.seven_months,
          depositRate.eight_months,
          depositRate.nine_months,
          depositRate.ten_months,
          depositRate.eleven_months,
          depositRate.twelve_months,
          depositRate.eighteen_months,
          depositRate.twenty_four_months,
          depositRate.thirty_six_months,
          depositRate.forty_eight_months,
          depositRate.sixty_months,
          depositRate.commission,
          depositRate.created_at,
          depositRate.updated_at,
          depositRate.bank_id,
          bank.bank_name,
          bank.id AS bank_id
        `;

      // Main query without ORDER BY sortBy column since we're showing all
      const query = `
      SELECT ${selectColumns}
      FROM deposit_rate depositRate
      LEFT JOIN bank bank ON depositRate.bank_id = bank.id
      ${whereClause}
      ORDER BY depositRate.created_at ${sortOrder}
      LIMIT ? OFFSET ?
    `;

      // Count query
      const countQuery = `
      SELECT COUNT(*) AS total
      FROM deposit_rate depositRate
      ${whereClause}
    `;

      // Add limit and offset to main query parameters
      parameters.push(limit as never, offset as never);

      // Execute queries
      const [depositRates, countResult] = await Promise.all([
        this.repo.query(query, parameters),
        this.repo.query(countQuery, countParameters)
      ]);

      const total = parseInt(countResult[0]?.total || '0');

      // Helper functions for interest calculation
      const parseRate = (rateStr: string): number => {
        if (!rateStr || rateStr === '-' || rateStr === 'N/A' || rateStr.trim() === '') {
          return 0;
        }
        const cleanStr = rateStr.replace(/%/g, '').replace(/\s/g, '').trim();
        const numVal = parseFloat(cleanStr);
        return isNaN(numVal) ? 0 : numVal / 100;
      };

      const calculateSimpleInterest = (principal: number, rate: number, timeInYears: number): number => {
        return principal * rate * timeInYears;
      };

      const calculateCompoundInterest = (principal: number, rate: number, timeInYears: number): number => {
        const monthlyRate = rate / 12;
        const totalMonths = timeInYears * 12;
        return principal * Math.pow(1 + monthlyRate, totalMonths) - principal;
      };

      // Map column names to months
      const monthsMap: Record<string, number> = {
        'one_month': 1,
        'two_months': 2,
        'three_months': 3,
        'four_months': 4,
        'five_months': 5,
        'six_months': 6,
        'seven_months': 7,
        'eight_months': 8,
        'nine_months': 9,
        'ten_months': 10,
        'eleven_months': 11,
        'twelve_months': 12,
        'eighteen_months': 18,
        'twenty_four_months': 24,
        'thirty_six_months': 36,
        'forty_eight_months': 48,
        'sixty_months': 60
      };

      // Process each deposit rate record and calculate interest for ALL months
      const principal = amount ? parseFloat(amount) : 0;
      const processedData = depositRates.map(item => {
        const calculatedInterests: Record<string, any> = {};

        const isMaturityType = item.deposite_type?.toLowerCase().includes('maturity') ||
          item.deposite_type?.toLowerCase().includes('fixed');

        // Calculate interest for each time period
        validSortColumns.forEach(column => {
          const rateStr = item[column];
          const rate = parseRate(rateStr);
          const months = monthsMap[column];

          if (principal > 0 && rate > 0 && months) {
            const timeInYears = months / 12;
            let interest = 0;

            if (isMaturityType) {
              interest = calculateSimpleInterest(principal, rate, timeInYears);
            } else {
              interest = calculateCompoundInterest(principal, rate, timeInYears);
            }

            const maturityAmount = principal + interest;

            calculatedInterests[column] = {
              rate: rateStr,
              interestEarned: parseFloat(interest.toFixed(2)),
              maturityAmount: parseFloat(maturityAmount.toFixed(2)),
              principal: principal,
              timeInMonths: months,
              interestType: isMaturityType ? 'Simple' : 'Compound'
            };
          } else {
            calculatedInterests[column] = {
              rate: rateStr || 'N/A',
              interestEarned: 0,
              maturityAmount: principal,
              principal: principal,
              timeInMonths: months || 0,
              interestType: 'N/A'
            };
          }
        });

        const bankObj = {
          id: item.bank_id,
          bank_name: item.bank_name
        };

        return {
          ...item,
          bank: bankObj,
          calculatedInterests,
          inputAmount: principal,
          interestType: isMaturityType ? 'Simple' : 'Compound'
        };
      });

      return {
        data: processedData,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
        sortOrder,
        filters: {
          deposite_type: deposite_type || null,
          currency_type: currency_type || null,
          amount: amount || null,
          bank_id: bank_id || null,
        },
      };

    } catch (error) {
      console.error('Error fetching deposit rates:', error);
      throw new InternalServerErrorException('Failed to fetch deposit rates');
    }
  }
}
