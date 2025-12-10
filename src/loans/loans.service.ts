import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { CreateLoanDto } from './dto/createLoanDto';
import { UpdateAutoLoanDto } from './dto/updateLoanDto';
import { Loan } from './entity/loan.entity';
import { LoanType } from './entity/loanType.entity';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private readonly repo: Repository<Loan>,

    @InjectRepository(LoanType)
    private readonly loanTypeRepo: Repository<LoanType>,

    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>
  ) { }


  private cleanString(str: string): string {
    return str
      .replace(/[\n\r\t]/g, '')  // Remove newlines, carriage returns, tabs
      .replace(/\s+/g, ' ')      // Replace multiple spaces with single space
      .trim();                   // Remove leading/trailing spaces
  }

  // async create(dto: CreateLoanDto): Promise<any> {
  //   try {
  //     console.log(dto)
  //     const { loanType_id, bank_id, ...loanData } = dto;
  //     const loan = this.repo.create({
  //       ...loanData,
  //       loan_type: { id: loanType_id },
  //       bank: { id: bank_id }
  //     });

  //     const saved = await this.repo.save(loan);

  //     return {
  //       message: 'Loan created successfully',
  //       data: saved,
  //     };
  //   } catch (error) {
  //     throw new InternalServerErrorException('Failed to create loan', {
  //       cause: error,
  //     });
  //   }
  // }

  async create(dto: CreateLoanDto): Promise<any> {
    try {
      console.log(dto);

      const {
        loanType_id,
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...loanData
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

      const loan = this.repo.create({
        ...loanData,
        commission: commissionData,
        loan_type: { id: loanType_id },
        bank: { id: bank_id }
      });

      const saved = await this.repo.save(loan);

      return {
        message: 'Loan created successfully',
        data: saved,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create loan', {
        cause: error,
      });
    }
  }
  //new updated function
  // async uploadLoanData(): Promise<any> {
  //   try {
  //     console.log("op1");
  //     const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
  //     const workbook = XLSX.readFile(absolutePath);
  //     console.log("op2");

  //     // Use sheet 9 (index 8) as requested
  //     const sheetName = workbook.SheetNames[8];
  //     console.log(workbook.SheetNames);
  //     console.log("op3");

  //     const worksheet = workbook.Sheets[sheetName];
  //     console.log("op4");

  //     const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

  //     let banks = [];
  //     let loantypes = [];

  //     for (const item of jsonData) {
  //       const typedItem = item as any;

  //       // Find loan type using the actual loan type from Excel
  //       const loanType = await this.loanTypeRepo.findOne({
  //         where: {
  //           name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
  //             name: typedItem["Category"]?.trim() || ""
  //           })
  //         }
  //       });

  //       if (loanType == null) {
  //         loantypes.push(typedItem["Loan Type"]?.trim() as never);
  //       }

  //       // Find bank using "Top 20 Banks in Cambodia" column
  //       const bank = await this.bankRepo.findOne({
  //         where: {
  //           bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
  //             name: this.cleanString(typedItem["Top 20 Banks in Cambodia"])
  //           })
  //         }
  //       });

  //       // Fixed the logic bug - should check bank, not loanType
  //       if (bank == null) {
  //         banks.push(typedItem["Top 20 Banks in Cambodia"] as never);
  //       }

  //       const loan = this.repo.create({
  //         // Map Excel columns to entity properties that exist in your entity
  //         loan_sub_type: typedItem["Loan Type"] ?? "-",

  //         // Map interest rate columns to existing entity properties
  //         rate_of_interest_usd: typedItem["Rate of Interest (USD)"] ?? null,
  //         rate_of_interest_khr: typedItem["Rate of Interest (KHR)"] ?? null,

  //         // Other existing entity properties
  //         conditions: typedItem["Conditions"] ?? "-",
  //         loan_period: typedItem["Loan period"] ?? "-",
  //         loan_amount: typedItem["Loan Amount"] ?? "-",

  //         // Amount limits from Excel
  //         minimum_loan_amount_usd: typedItem["Mini Loan Amount USD"] ?? "0",
  //         maximum_loan_amount_usd: typedItem["Max Loan Amount USD"] ?? "0",
  //         minimum_loan_amount_khr: typedItem["Mini Loan Amount KHR"] ?? "0",
  //         maximum_loan_amount_khr: typedItem["Max Loan Amount KHR"] ?? "0",
  //           minimum_loan_period: typedItem["Min Loan Tenure (Months)"] ?? "0",
  //         maximum_loan_period: typedItem["Max Loan Tenure (Months)"] ?? "0",

  //         // Relations
  //         bank: { id: bank?.id },
  //         loan_type: { id: loanType?.id }
  //       });

  //       await this.repo.save(loan);
  //     }

  //     console.log(jsonData[5]);
  //     console.log("banks:", banks);
  //     console.log("loantypes:", loantypes);

  //     return { "message": "Operation successful" };

  //   } catch (error) {
  //     console.log(error);
  //     throw new InternalServerErrorException('Failed to create loan', {
  //       cause: error,
  //     });
  //   }
  // }


  async uploadLoanData(): Promise<any> {
    try {
      console.log("op1");
      const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
      const workbook = XLSX.readFile(absolutePath);
      console.log("op2");

      // Change to sheet 9 (index 8) and add the missing columns
      const sheetName = workbook.SheetNames[9];
      console.log(workbook.SheetNames);
      console.log("op3");

      const worksheet = workbook.Sheets[sheetName];
      console.log("op4");

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

      let banks = [];
      let loantypes = [];

      for (const item of jsonData) {
        const typedItem = item as any;

        const loanType = await this.loanTypeRepo.findOne({
          where: {
            name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
              name: "Auto Loan"
            })
          }
        });

        if (loanType == null) {
          loantypes.push(typedItem["Loan Type"]?.trim() as never);
        }

        const bank = await this.bankRepo.findOne({
          where: {
            bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
              name: this.cleanString(typedItem["Financial Institute"])
            })
          }
        });

        if (bank == null) {
          banks.push(typedItem["Financial Institute"] as never);
        }

        const loan = this.repo.create({
          rate_of_interest_new_vehicle_usd: typedItem["Rate of Interest (New Car)"],
          rate_of_interest_old_vehicle_usd: typedItem["Rate of Interest (Old Car)"],
          vehicle_type: typedItem["Car Type (New/Old)"],
          conditions: typedItem["Conditions"] ?? "-",
          loan_period: typedItem["Loan period"] ?? "-",
          loan_amount: typedItem["Loan Amount"] ?? "-",
          loan_sub_type: typedItem["Loan Type"] ?? "-",
          minimum_loan_amount_usd: typedItem["Mini Loan Amount USD"] ?? "0",
          maximum_loan_amount_usd: typedItem["Max Loan Amount USD"] ?? "0",
          minimum_loan_amount_khr: typedItem["Mini Loan Amount KHR"] ?? "0",
          maximum_loan_amount_khr: typedItem["Max Loan Amount KHR"] ?? "0",
          minimum_loan_period: typedItem["Min Loan Tenure (Months)"] ?? "0",
          maximum_loan_period: typedItem["Max Loan Tenure (Months)"] ?? "0",
          bank: { id: bank?.id },
          loan_type: { id: loanType?.id }
        });

        await this.repo.save(loan);
      }

      console.log(jsonData[22]);
      console.log("banks:", banks);
      console.log("loantypes:", loantypes);

      return { "message": "Operation successful" };

    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Failed to create loan', {
        cause: error,
      });
    }
  }


  // async findAll(loanTypeId: number, amount: number, tenure: number, currency: string, carType: string, page: number = 1, limit: number = 10, isMotorLoan1: boolean,language:string): Promise<any> {
  //   try {
  //     const carTypeLower = carType?.toLowerCase() || '';
  //     const currencyLower = currency?.toLowerCase() || '';
  //     const offset = (page - 1) * limit;

  //     const tenureInMonths = tenure;

  //     const dataQuery = `
  //   SELECT 
  //     loan.*,
  //     loan_type.id as loan_type_id,
  //     loan_type.name as loan_type_name,
  //     loan_type.isMotorLoan as loan_type_isMotorLoan,
  //     bank.id as bank_id,
  //     bank.bank_name as bank_name,
  //     bank.type as bank_type
  //   FROM loan 
  //   INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //   INNER JOIN bank ON bank.id = loan.bank_id
  //   WHERE loan_type.id = ?
  //   AND (
  //     CASE 
  //       WHEN ? = 'usd' THEN
  //         (
  //           -- Minimum amount: remove commas then convert to decimal, treat invalid as 0
  //           CASE 
  //             WHEN loan.minimum_loan_amount_usd IS NULL OR loan.minimum_loan_amount_usd = '' OR loan.minimum_loan_amount_usd = '-'
  //             THEN 0
  //             ELSE CAST(REPLACE(loan.minimum_loan_amount_usd, ',', '') AS DECIMAL(15,2))
  //           END <= ?
  //           AND
  //           -- Maximum amount: remove commas then convert to decimal, treat invalid as no limit
  //           (
  //             loan.maximum_loan_amount_usd IS NULL OR 
  //             loan.maximum_loan_amount_usd = '' OR 
  //             loan.maximum_loan_amount_usd = '-' OR
  //             CAST(REPLACE(loan.maximum_loan_amount_usd, ',', '') AS DECIMAL(15,2)) >= ?
  //           )
  //         )
  //       WHEN ? = 'khr' THEN
  //         (
  //           -- Minimum amount: remove commas then convert to decimal, treat invalid as 0
  //           CASE 
  //             WHEN loan.minimum_loan_amount_khr IS NULL OR loan.minimum_loan_amount_khr = '' OR loan.minimum_loan_amount_khr = '-'
  //             THEN 0
  //             ELSE CAST(REPLACE(loan.minimum_loan_amount_khr, ',', '') AS DECIMAL(15,2))
  //           END <= ?
  //           AND
  //           -- Maximum amount: remove commas then convert to decimal, treat invalid as no limit
  //           (
  //             loan.maximum_loan_amount_khr IS NULL OR 
  //             loan.maximum_loan_amount_khr = '' OR 
  //             loan.maximum_loan_amount_khr = '-' OR
  //             CAST(REPLACE(loan.maximum_loan_amount_khr, ',', '') AS DECIMAL(15,2)) >= ?
  //           )
  //         )
  //       ELSE 1 = 1
  //     END
  //   )
  //   AND (
  //     -- Minimum loan period check: ignore if invalid, otherwise validate
  //     (
  //       loan.minimum_loan_period IS NULL OR 
  //       loan.minimum_loan_period = '' OR 
  //       loan.minimum_loan_period = '-' OR
  //       (
  //         loan.minimum_loan_period REGEXP '^[0-9]+$' 
  //         AND CAST(loan.minimum_loan_period AS UNSIGNED) <= ?
  //       )
  //     )
  //     AND
  //     -- Maximum loan period check: ignore if invalid, otherwise validate  
  //     (
  //       loan.maximum_loan_period IS NULL OR 
  //       loan.maximum_loan_period = '' OR 
  //       loan.maximum_loan_period = '-' OR
  //       (
  //         loan.maximum_loan_period REGEXP '^[0-9]+$' 
  //         AND CAST(loan.maximum_loan_period AS UNSIGNED) >= ?
  //       )
  //     )
  //   )
  //   ORDER BY
  //     CASE
  //       WHEN loan_type.isMotorLoan = 1 AND ? = 'new' THEN
  //         CASE 
  //           WHEN loan.rate_of_interest_new_vehicle_usd IS NULL OR loan.rate_of_interest_new_vehicle_usd = '' OR loan.rate_of_interest_new_vehicle_usd = '-' 
  //           THEN 999999 
  //           ELSE CAST(REPLACE(loan.rate_of_interest_new_vehicle_usd, '%', '') AS DECIMAL(10,2)) 
  //         END
  //       WHEN loan_type.isMotorLoan = 1 AND ? = 'old' THEN
  //         CASE 
  //           WHEN loan.rate_of_interest_old_vehicle_usd IS NULL OR loan.rate_of_interest_old_vehicle_usd = '' OR loan.rate_of_interest_old_vehicle_usd = '-' 
  //           THEN 999999 
  //           ELSE CAST(REPLACE(loan.rate_of_interest_old_vehicle_usd, '%', '') AS DECIMAL(10,2)) 
  //         END
  //       WHEN loan_type.isMotorLoan = 0 AND ? = 'usd' THEN
  //         CASE 
  //           WHEN loan.rate_of_interest_usd IS NULL OR loan.rate_of_interest_usd = '' OR loan.rate_of_interest_usd = '-' 
  //           THEN 999999 
  //           ELSE CAST(REPLACE(loan.rate_of_interest_usd, '%', '') AS DECIMAL(10,2)) 
  //         END
  //       WHEN loan_type.isMotorLoan = 0 AND ? = 'khr' THEN
  //         CASE 
  //           WHEN loan.rate_of_interest_khr IS NULL OR loan.rate_of_interest_khr = '' OR loan.rate_of_interest_khr = '-' 
  //           THEN 999999 
  //           ELSE CAST(REPLACE(loan.rate_of_interest_khr, '%', '') AS DECIMAL(10,2)) 
  //         END
  //       ELSE 999999
  //     END ASC
  //   LIMIT ? OFFSET ?
  // `;

  //     const countQuery = `
  //   SELECT COUNT(*) as total
  //   FROM loan 
  //   INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //   WHERE loan_type.id = ?
  //   AND (
  //     CASE 
  //       WHEN ? = 'usd' THEN
  //         (
  //           -- Minimum amount: remove commas then convert to decimal, treat invalid as 0
  //           CASE 
  //             WHEN loan.minimum_loan_amount_usd IS NULL OR loan.minimum_loan_amount_usd = '' OR loan.minimum_loan_amount_usd = '-'
  //             THEN 0
  //             ELSE CAST(REPLACE(loan.minimum_loan_amount_usd, ',', '') AS DECIMAL(15,2))
  //           END <= ?
  //           AND
  //           -- Maximum amount: remove commas then convert to decimal, treat invalid as no limit
  //           (
  //             loan.maximum_loan_amount_usd IS NULL OR 
  //             loan.maximum_loan_amount_usd = '' OR 
  //             loan.maximum_loan_amount_usd = '-' OR
  //             CAST(REPLACE(loan.maximum_loan_amount_usd, ',', '') AS DECIMAL(15,2)) >= ?
  //           )
  //         )
  //       WHEN ? = 'khr' THEN
  //         (
  //           -- Minimum amount: remove commas then convert to decimal, treat invalid as 0
  //           CASE 
  //             WHEN loan.minimum_loan_amount_khr IS NULL OR loan.minimum_loan_amount_khr = '' OR loan.minimum_loan_amount_khr = '-'
  //             THEN 0
  //             ELSE CAST(REPLACE(loan.minimum_loan_amount_khr, ',', '') AS DECIMAL(15,2))
  //           END <= ?
  //           AND
  //           -- Maximum amount: remove commas then convert to decimal, treat invalid as no limit
  //           (
  //             loan.maximum_loan_amount_khr IS NULL OR 
  //             loan.maximum_loan_amount_khr = '' OR 
  //             loan.maximum_loan_amount_khr = '-' OR
  //             CAST(REPLACE(loan.maximum_loan_amount_khr, ',', '') AS DECIMAL(15,2)) >= ?
  //           )
  //         )
  //       ELSE 1 = 1
  //     END
  //   )
  //   AND (
  //     -- Minimum loan period check: ignore if invalid, otherwise validate
  //     (
  //       loan.minimum_loan_period IS NULL OR 
  //       loan.minimum_loan_period = '' OR 
  //       loan.minimum_loan_period = '-' OR
  //       (
  //         loan.minimum_loan_period REGEXP '^[0-9]+$' 
  //         AND CAST(loan.minimum_loan_period AS UNSIGNED) <= ?
  //       )
  //     )
  //     AND
  //     -- Maximum loan period check: ignore if invalid, otherwise validate  
  //     (
  //       loan.maximum_loan_period IS NULL OR 
  //       loan.maximum_loan_period = '' OR 
  //       loan.maximum_loan_period = '-' OR
  //       (
  //         loan.maximum_loan_period REGEXP '^[0-9]+$' 
  //         AND CAST(loan.maximum_loan_period AS UNSIGNED) >= ?
  //       )
  //     )
  //   )
  // `;

  //     const [loans, totalRecords] = await Promise.all([
  //       this.repo.manager.query(dataQuery, [
  //         loanTypeId,
  //         currencyLower,    // Currency for amount filtering
  //         amount,           // Amount for minimum check
  //         amount,           // Amount for maximum check
  //         currencyLower,    // Currency for KHR filtering  
  //         amount,           // Amount for KHR minimum check
  //         amount,           // Amount for KHR maximum check
  //         tenureInMonths,   // Tenure for minimum period check
  //         tenureInMonths,   // Tenure for maximum period check
  //         carTypeLower,     // Car type for ordering
  //         carTypeLower,     // Car type for ordering
  //         currencyLower,    // Currency for ordering USD
  //         currencyLower,    // Currency for ordering KHR
  //         limit,
  //         offset
  //       ]),
  //       this.repo.manager.query(countQuery, [
  //         loanTypeId,
  //         currencyLower,    // Currency for count filtering
  //         amount,           // Amount for count minimum check
  //         amount,           // Amount for count maximum check
  //         currencyLower,    // Currency for count KHR filtering
  //         amount,           // Amount for count KHR minimum check
  //         amount,           // Amount for count KHR maximum check
  //         tenureInMonths,   // Tenure for count minimum period check
  //         tenureInMonths    // Tenure for count maximum period check
  //       ])
  //     ]);

  //     if (!loans.length) {
  //       return {
  //         message: 'No loans found for this loan type.',
  //         count: 0,
  //         data: [],
  //       };
  //     }

  //     const isMotorLoan = loans[0].loan_type_isMotorLoan;
  //     const processedLoans: any = loans.filter(loan => {
  //       if (isMotorLoan && carType?.toLowerCase() === 'old' && loan.vehicle_type?.toLowerCase() === "new") return false;
  //       return true;
  //     }).map((loan) => {
  //       let applicableRateString: string | null = null;

  //       if (isMotorLoan) {
  //         if (carType?.toLowerCase() === 'new') {
  //           applicableRateString = loan.rate_of_interest_new_vehicle_usd ?? null;
  //         } else if (carType?.toLowerCase() === 'old') {
  //           applicableRateString = loan.rate_of_interest_old_vehicle_usd ?? null;
  //         }
  //       } else {
  //         if (currency?.toLowerCase() === 'usd') {
  //           applicableRateString = loan.rate_of_interest_usd ?? null;
  //         } else if (currency?.toLowerCase() === 'khr') {
  //           applicableRateString = loan.rate_of_interest_khr ?? null;
  //         }
  //       }

  //       let monthlyPayment: number | null = null;
  //       if (applicableRateString) {
  //         const annualRate = parseInt(applicableRateString.replace('%', ''));

  //         if (!isNaN(annualRate)) {
  //           monthlyPayment = this.calculateEmi(amount, annualRate, tenure);
  //         }
  //       }
  //       monthlyPayment = Number(monthlyPayment?.toFixed(2));
  //       return {
  //         ...loan,
  //         monthlyPayment,
  //       };
  //     });

  //     return {
  //       message: 'Loans fetched successfully',
  //       totalRecords: totalRecords[0]?.total ?? "",
  //       data: processedLoans,
  //     };
  //   } catch (error) {
  //     console.log(error);
  //     throw new InternalServerErrorException('Failed to fetch loans', {
  //       cause: error,
  //     });
  //   }
  // }

  // async findAllForAdmin(
  //   loanTypeId?: number,
  //   subProduct?: string,
  //   bankIds: number[] = [],
  //   page: number = 1,
  //   limit: number = 10,
  //   language:string
  // ): Promise<any> {
  //   try {
  //     const offset = (page - 1) * limit;
  //     console.log(loanTypeId);
  //     // Input validation
  //     if (page < 1) page = 1;
  //     if (limit < 1 || limit > 100) limit = 10; // Prevent excessive data retrieval

  //     // Build WHERE conditions and parameters
  //     const { whereClause, dataParams, countParams } = this.buildWhereConditions(
  //       loanTypeId,
  //       subProduct,
  //       bankIds
  //     );

  //     const dataQuery = `
  //     SELECT 
  //       loan.*,
  //       loan_type.id as loan_type_id,
  //       loan_type.name as loan_type_name,
  //       loan_type.isMotorLoan as loan_type_isMotorLoan,
  //       bank.id as bank_id,
  //       bank.bank_name as bank_name,
  //       bank.type as bank_type
  //     FROM loan 
  //     INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //     INNER JOIN bank ON bank.id = loan.bank_id
  //     ${whereClause}
  //     ORDER BY loan.created_at DESC
  //     LIMIT ? OFFSET ?
  //   `;

  //     const countQuery = `
  //     SELECT COUNT(*) as total
  //     FROM loan 
  //     INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //     INNER JOIN bank ON bank.id = loan.bank_id
  //     ${whereClause}
  //   `;

  //     // Add pagination parameters to data query
  //     dataParams.push(limit, offset);

  //     const [loans, totalRecords] = await Promise.all([
  //       this.repo.manager.query(dataQuery, dataParams),
  //       this.repo.manager.query(countQuery, countParams)
  //     ]);

  //     if (!loans.length) {
  //       return {
  //         message: 'No loans found for the specified criteria.',
  //         totalRecords: 0,
  //         currentPage: page,
  //         totalPages: 0,
  //         data: [],
  //       };
  //     }

  //     const totalCount = totalRecords[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);

  //     return {
  //       message: 'Loans fetched successfully',
  //       totalRecords: totalCount,
  //       currentPage: page,
  //       totalPages: totalPages,
  //       data: loans,
  //     };
  //   } catch (error) {
  //     console.log(error);
  //     throw new InternalServerErrorException('Failed to fetch loans', {
  //       cause: error,
  //     });
  //   }
  // }

  async findAll(
    loanTypeId: number,
    amount: number,
    tenure: number,
    currency: string,
    carType: string,
    page: number = 1,
    limit: number = 10,
    isMotorLoan1: boolean,
    language: string
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';
      const carTypeLower = carType?.toLowerCase() || '';
      const currencyLower = currency?.toLowerCase() || '';
      const offset = (page - 1) * limit;

      const tenureInMonths = tenure;

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          loan.id,
          loan.loan_sub_type_khr AS loan_sub_type,
          loan.rate_of_interest_usd_khr AS rate_of_interest_usd,
          loan.rate_of_interest_khr_khr AS rate_of_interest_khr,
          loan.rate_of_interest_old_vehicle_usd_khr AS rate_of_interest_old_vehicle_usd,
          loan.rate_of_interest_new_vehicle_usd_khr AS rate_of_interest_new_vehicle_usd,
          loan.vehicle_type_khr AS vehicle_type,
          loan.conditions_khr AS conditions,
          loan.loan_period_khr AS loan_period,
          loan.loan_amount_khr AS loan_amount,
          loan.minimum_loan_amount_usd_khr AS minimum_loan_amount_usd,
          loan.maximum_loan_amount_usd_khr AS maximum_loan_amount_usd,
          loan.minimum_loan_amount_khr_khr AS minimum_loan_amount_khr,
          loan.maximum_loan_amount_khr_khr AS maximum_loan_amount_khr,
          loan.minimum_loan_period_khr AS minimum_loan_period,
          loan.maximum_loan_period_khr AS maximum_loan_period,
          loan.commission,
          loan.created_at,
          loan.updated_at,
          loan.bank_id AS loan_bank_id,
          loan.loanType_id AS loan_loanType_id,
          loan_type.id AS loan_type_id,
          loan_type.name_khr AS loan_type_name,
          loan_type.isMotorLoan AS loan_type_isMotorLoan,
          bank.id AS bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type
        `
        : `
          loan.id,
          loan.loan_sub_type,
          loan.rate_of_interest_usd,
          loan.rate_of_interest_khr,
          loan.rate_of_interest_old_vehicle_usd,
          loan.rate_of_interest_new_vehicle_usd,
          loan.vehicle_type,
          loan.conditions,
          loan.loan_period,
          loan.loan_amount,
          loan.minimum_loan_amount_usd,
          loan.maximum_loan_amount_usd,
          loan.minimum_loan_amount_khr,
          loan.maximum_loan_amount_khr,
          loan.minimum_loan_period,
          loan.maximum_loan_period,
          loan.commission,
          loan.created_at,
          loan.updated_at,
          loan.bank_id,
          loan.loanType_id,
          loan_type.id AS loan_type_id,
          loan_type.name AS loan_type_name,
          loan_type.isMotorLoan AS loan_type_isMotorLoan,
          bank.id AS bank_id,
          bank.bank_name AS bank_name,
          bank.type AS bank_type
        `;

      // Dynamic column names for WHERE and ORDER BY
      const minLoanPeriodCol = isKhmer ? 'minimum_loan_period_khr' : 'minimum_loan_period';
      const maxLoanPeriodCol = isKhmer ? 'maximum_loan_period_khr' : 'maximum_loan_period';
      const rateNewVehicleCol = isKhmer ? 'rate_of_interest_new_vehicle_usd_khr' : 'rate_of_interest_new_vehicle_usd';
      const rateOldVehicleCol = isKhmer ? 'rate_of_interest_old_vehicle_usd_khr' : 'rate_of_interest_old_vehicle_usd';
      const rateUsdCol = isKhmer ? 'rate_of_interest_usd_khr' : 'rate_of_interest_usd';
      const rateKhrCol = isKhmer ? 'rate_of_interest_khr_khr' : 'rate_of_interest_khr';

      const dataQuery = `
      SELECT ${selectColumns}
      FROM loan 
      INNER JOIN loan_type ON loan_type.id = loan.loanType_id
      INNER JOIN bank ON bank.id = loan.bank_id
      WHERE loan_type.id = ?
      AND (
        CASE 
          WHEN ? = 'usd' THEN
            (
              CASE 
                WHEN loan.minimum_loan_amount_usd IS NULL OR loan.minimum_loan_amount_usd = '' OR loan.minimum_loan_amount_usd = '-'
                THEN 0
                ELSE CAST(REPLACE(loan.minimum_loan_amount_usd, ',', '') AS DECIMAL(15,2))
              END <= ?
              AND
              (
                loan.maximum_loan_amount_usd IS NULL OR 
                loan.maximum_loan_amount_usd = '' OR 
                loan.maximum_loan_amount_usd = '-' OR
                CAST(REPLACE(loan.maximum_loan_amount_usd, ',', '') AS DECIMAL(15,2)) >= ?
              )
            )
          WHEN ? = 'khr' THEN
            (
              CASE 
                WHEN loan.minimum_loan_amount_khr IS NULL OR loan.minimum_loan_amount_khr = '' OR loan.minimum_loan_amount_khr = '-'
                THEN 0
                ELSE CAST(REPLACE(loan.minimum_loan_amount_khr, ',', '') AS DECIMAL(15,2))
              END <= ?
              AND
              (
                loan.maximum_loan_amount_khr IS NULL OR 
                loan.maximum_loan_amount_khr = '' OR 
                loan.maximum_loan_amount_khr = '-' OR
                CAST(REPLACE(loan.maximum_loan_amount_khr, ',', '') AS DECIMAL(15,2)) >= ?
              )
            )
          ELSE 1 = 1
        END
      )
      AND (
        (
          loan.${minLoanPeriodCol} IS NULL OR 
          loan.${minLoanPeriodCol} = '' OR 
          loan.${minLoanPeriodCol} = '-' OR
          (
            loan.${minLoanPeriodCol} REGEXP '^[0-9]+$' 
            AND CAST(loan.${minLoanPeriodCol} AS UNSIGNED) <= ?
          )
        )
        AND
        (
          loan.${maxLoanPeriodCol} IS NULL OR 
          loan.${maxLoanPeriodCol} = '' OR 
          loan.${maxLoanPeriodCol} = '-' OR
          (
            loan.${maxLoanPeriodCol} REGEXP '^[0-9]+$' 
            AND CAST(loan.${maxLoanPeriodCol} AS UNSIGNED) >= ?
          )
        )
      )
      ORDER BY
        CASE
          WHEN loan_type.isMotorLoan = 1 AND ? = 'new' THEN
            CASE 
              WHEN loan.${rateNewVehicleCol} IS NULL OR loan.${rateNewVehicleCol} = '' OR loan.${rateNewVehicleCol} = '-' 
              THEN 999999 
              ELSE CAST(REPLACE(loan.${rateNewVehicleCol}, '%', '') AS DECIMAL(10,2)) 
            END
          WHEN loan_type.isMotorLoan = 1 AND ? = 'old' THEN
            CASE 
              WHEN loan.${rateOldVehicleCol} IS NULL OR loan.${rateOldVehicleCol} = '' OR loan.${rateOldVehicleCol} = '-' 
              THEN 999999 
              ELSE CAST(REPLACE(loan.${rateOldVehicleCol}, '%', '') AS DECIMAL(10,2)) 
            END
          WHEN loan_type.isMotorLoan = 0 AND ? = 'usd' THEN
            CASE 
              WHEN loan.${rateUsdCol} IS NULL OR loan.${rateUsdCol} = '' OR loan.${rateUsdCol} = '-' 
              THEN 999999 
              ELSE CAST(REPLACE(loan.${rateUsdCol}, '%', '') AS DECIMAL(10,2)) 
            END
          WHEN loan_type.isMotorLoan = 0 AND ? = 'khr' THEN
            CASE 
              WHEN loan.${rateKhrCol} IS NULL OR loan.${rateKhrCol} = '' OR loan.${rateKhrCol} = '-' 
              THEN 999999 
              ELSE CAST(REPLACE(loan.${rateKhrCol}, '%', '') AS DECIMAL(10,2)) 
            END
          ELSE 999999
        END ASC
      LIMIT ? OFFSET ?
    `;

      const countQuery = `
      SELECT COUNT(*) AS total
      FROM loan 
      INNER JOIN loan_type ON loan_type.id = loan.loanType_id
      WHERE loan_type.id = ?
      AND (
        CASE 
          WHEN ? = 'usd' THEN
            (
              CASE 
                WHEN loan.minimum_loan_amount_usd IS NULL OR loan.minimum_loan_amount_usd = '' OR loan.minimum_loan_amount_usd = '-'
                THEN 0
                ELSE CAST(REPLACE(loan.minimum_loan_amount_usd, ',', '') AS DECIMAL(15,2))
              END <= ?
              AND
              (
                loan.maximum_loan_amount_usd IS NULL OR 
                loan.maximum_loan_amount_usd = '' OR 
                loan.maximum_loan_amount_usd = '-' OR
                CAST(REPLACE(loan.maximum_loan_amount_usd, ',', '') AS DECIMAL(15,2)) >= ?
              )
            )
          WHEN ? = 'khr' THEN
            (
              CASE 
                WHEN loan.minimum_loan_amount_khr IS NULL OR loan.minimum_loan_amount_khr = '' OR loan.minimum_loan_amount_khr = '-'
                THEN 0
                ELSE CAST(REPLACE(loan.minimum_loan_amount_khr, ',', '') AS DECIMAL(15,2))
              END <= ?
              AND
              (
                loan.maximum_loan_amount_khr IS NULL OR 
                loan.maximum_loan_amount_khr = '' OR 
                loan.maximum_loan_amount_khr = '-' OR
                CAST(REPLACE(loan.maximum_loan_amount_khr, ',', '') AS DECIMAL(15,2)) >= ?
              )
            )
          ELSE 1 = 1
        END
      )
      AND (
        (
          loan.${minLoanPeriodCol} IS NULL OR 
          loan.${minLoanPeriodCol} = '' OR 
          loan.${minLoanPeriodCol} = '-' OR
          (
            loan.${minLoanPeriodCol} REGEXP '^[0-9]+$' 
            AND CAST(loan.${minLoanPeriodCol} AS UNSIGNED) <= ?
          )
        )
        AND
        (
          loan.${maxLoanPeriodCol} IS NULL OR 
          loan.${maxLoanPeriodCol} = '' OR 
          loan.${maxLoanPeriodCol} = '-' OR
          (
            loan.${maxLoanPeriodCol} REGEXP '^[0-9]+$' 
            AND CAST(loan.${maxLoanPeriodCol} AS UNSIGNED) >= ?
          )
        )
      )
    `;

      const [loans, totalRecords] = await Promise.all([
        this.repo.manager.query(dataQuery, [
          loanTypeId,
          currencyLower,
          amount,
          amount,
          currencyLower,
          amount,
          amount,
          tenureInMonths,
          tenureInMonths,
          carTypeLower,
          carTypeLower,
          currencyLower,
          currencyLower,
          limit,
          offset
        ]),
        this.repo.manager.query(countQuery, [
          loanTypeId,
          currencyLower,
          amount,
          amount,
          currencyLower,
          amount,
          amount,
          tenureInMonths,
          tenureInMonths
        ])
      ]);

      if (!loans.length) {
        return {
          message: 'No loans found for this loan type.',
          count: 0,
          data: [],
        };
      }

      const isMotorLoan = loans[0].loan_type_isMotorLoan;
      const processedLoans: any = loans.filter(loan => {
        if (isMotorLoan && carType?.toLowerCase() === 'old' && loan.vehicle_type?.toLowerCase() === "new") return false;
        return true;
      }).map((loan) => {
        let applicableRateString: string | null = null;

        if (isMotorLoan) {
          if (carType?.toLowerCase() === 'new') {
            applicableRateString = loan.rate_of_interest_new_vehicle_usd ?? null;
          } else if (carType?.toLowerCase() === 'old') {
            applicableRateString = loan.rate_of_interest_old_vehicle_usd ?? null;
          }
        } else {
          if (currency?.toLowerCase() === 'usd') {
            applicableRateString = loan.rate_of_interest_usd ?? null;
          } else if (currency?.toLowerCase() === 'khr') {
            applicableRateString = loan.rate_of_interest_khr ?? null;
          }
        }

        let monthlyPayment: number | null = null;
        if (applicableRateString) {
          const annualRate = parseInt(applicableRateString.replace('%', ''));

          if (!isNaN(annualRate)) {
            monthlyPayment = this.calculateEmi(amount, annualRate, tenure);
          }
        }
        monthlyPayment = Number(monthlyPayment?.toFixed(2));
        return {
          ...loan,
          monthlyPayment,
        };
      });

      return {
        message: 'Loans fetched successfully',
        totalRecords: totalRecords[0]?.total ?? "",
        data: processedLoans,
      };
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException('Failed to fetch loans', {
        cause: error,
      });
    }
  }

  // async findAllForAdmin(
  //   language: string,
  //   loanTypeId?: string,
  //   subProduct?: string,
  //   bankIds: string[] = [],
  //   page: number = 1,
  //   limit: number = 10,
  // ): Promise<any> {
  //   try {
  //     const isKhmer = language?.toUpperCase() === 'KHR';
  //     const offset = (page - 1) * limit;
  //     console.log(loanTypeId);

  //     // Input validation
  //     if (page < 1) page = 1;
  //     if (limit < 1 || limit > 100) limit = 10;

  //     // Build WHERE conditions and parameters
  //     const { whereClause, dataParams, countParams } = this.buildWhereConditions(
  //       loanTypeId,
  //       subProduct,
  //       bankIds
  //     );

  //     // Dynamic column selection based on language
  //     const selectColumns = isKhmer
  //       ? `
  //         loan.id,
  //         loan.loan_sub_type_khr AS loan_sub_type,
  //         loan.rate_of_interest_usd_khr AS rate_of_interest_usd,
  //         loan.rate_of_interest_khr_khr AS rate_of_interest_khr,
  //         loan.rate_of_interest_old_vehicle_usd_khr AS rate_of_interest_old_vehicle_usd,
  //         loan.rate_of_interest_new_vehicle_usd_khr AS rate_of_interest_new_vehicle_usd,
  //         loan.vehicle_type_khr AS vehicle_type,
  //         loan.conditions_khr AS conditions,
  //         loan.loan_period_khr AS loan_period,
  //         loan.loan_amount_khr AS loan_amount,
  //         loan.minimum_loan_amount_usd_khr AS minimum_loan_amount_usd,
  //         loan.maximum_loan_amount_usd_khr AS maximum_loan_amount_usd,
  //         loan.minimum_loan_amount_khr_khr AS minimum_loan_amount_khr,
  //         loan.maximum_loan_amount_khr_khr AS maximum_loan_amount_khr,
  //         loan.minimum_loan_period_khr AS minimum_loan_period,
  //         loan.maximum_loan_period_khr AS maximum_loan_period,
  //         loan.commission,
  //         loan.created_at,
  //         loan.updated_at,
  //         loan.bank_id AS loan_bank_id,
  //         loan.loanType_id AS loan_loanType_id,
  //         loan_type.id AS loan_type_id,
  //         loan_type.name_khr AS loan_type_name,
  //         loan_type.isMotorLoan AS loan_type_isMotorLoan,
  //         bank.id AS bank_id,
  //         bank.bank_name_khr as bank_name,
  //         bank.type_khr as bank_type
  //       `
  //       : `
  //         loan.id,
  //         loan.loan_sub_type,
  //         loan.rate_of_interest_usd,
  //         loan.rate_of_interest_khr,
  //         loan.rate_of_interest_old_vehicle_usd,
  //         loan.rate_of_interest_new_vehicle_usd,
  //         loan.vehicle_type,
  //         loan.conditions,
  //         loan.loan_period,
  //         loan.loan_amount,
  //         loan.minimum_loan_amount_usd,
  //         loan.maximum_loan_amount_usd,
  //         loan.minimum_loan_amount_khr,
  //         loan.maximum_loan_amount_khr,
  //         loan.minimum_loan_period,
  //         loan.maximum_loan_period,
  //         loan.commission,
  //         loan.created_at,
  //         loan.updated_at,
  //         loan.bank_id,
  //         loan.loanType_id,
  //         loan_type.id AS loan_type_id,
  //         loan_type.name AS loan_type_name,
  //         loan_type.isMotorLoan AS loan_type_isMotorLoan,
  //         bank.id AS bank_id,
  //         bank.bank_name AS bank_name,
  //         bank.type AS bank_type
  //       `;

  //     const dataQuery = `
  //     SELECT ${selectColumns}
  //     FROM loan 
  //     INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //     INNER JOIN bank ON bank.id = loan.bank_id
  //     ${whereClause}
  //     ORDER BY loan.created_at DESC
  //     LIMIT ? OFFSET ?
  //   `;

  //     const countQuery = `
  //     SELECT COUNT(*) AS total
  //     FROM loan 
  //     INNER JOIN loan_type ON loan_type.id = loan.loanType_id
  //     INNER JOIN bank ON bank.id = loan.bank_id
  //     ${whereClause}
  //   `;

  //     // Add pagination parameters to data query
  //     dataParams.push(limit, offset);

  //     const [loans, totalRecords] = await Promise.all([
  //       this.repo.manager.query(dataQuery, dataParams),
  //       this.repo.manager.query(countQuery, countParams)
  //     ]);

  //     if (!loans.length) {
  //       return {
  //         message: 'No loans found for the specified criteria.',
  //         totalRecords: 0,
  //         currentPage: page,
  //         totalPages: 0,
  //         data: [],
  //       };
  //     }

  //     const totalCount = totalRecords[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);

  //     return {
  //       message: 'Loans fetched successfully',
  //       totalRecords: totalCount,
  //       currentPage: page,
  //       totalPages: totalPages,
  //       data: loans,
  //     };
  //   } catch (error) {
  //     console.log(error);
  //     throw new InternalServerErrorException('Failed to fetch loans', {
  //       cause: error,
  //     });
  //   }
  // }

  // private buildWhereConditions(
  //   loanTypeId?: string,
  //   subProduct?: string,
  //   bankIds?: string[]
  // ) {
  //   let whereClause = 'WHERE 1=1';
  //   const dataParams: any[] = [];
  //   const countParams: any[] = [];

  //   // Add loanTypeId filter if provided
  //   if (loanTypeId && Number.isInteger(loanTypeId)) {
  //     whereClause += ' AND loan_type.id = ?';
  //     dataParams.push(`"`+loanTypeId+`"`);
  //     countParams.push(`"`+loanTypeId+`"`);
  //   }

  //   // Add subProduct filter if provided
  //   if (subProduct && typeof subProduct === 'string' && subProduct.trim().length > 0) {
  //     whereClause += ' AND loan.subProduct = ?';
  //     const sanitizedSubProduct = subProduct.trim();
  //     dataParams.push(sanitizedSubProduct);
  //     countParams.push(sanitizedSubProduct);
  //   }

  //   // Add banks filter if provided
  //   if (bankIds && Array.isArray(bankIds) && bankIds.length > 0) {
  //     // Validate all bankIds are positive integers
  //     const validBankIds = bankIds

  //     if (validBankIds.length > 0) {
  //       const placeholders = validBankIds.map(() => '?').join(',');
  //       whereClause += ` AND bank.id IN (${placeholders})`;
  //       dataParams.push(...validBankIds);
  //       countParams.push(...validBankIds);
  //     }
  //   }

  //   return { whereClause, dataParams, countParams };
  // }

  async findAllForAdmin(
  language: string,
  loanTypeId?: string,
  subProduct?: string,
  bankId?: string,  // Changed from bankIds: string[] = []
  page: number = 1,
  limit: number = 10,
): Promise<any> {
  try {
    const isKhmer = language?.toUpperCase() === 'KHR';
    const offset = (page - 1) * limit;

    // Input validation
    if (page < 1) page = 1;
    if (limit < 1 || limit > 100) limit = 10;

    // Build WHERE conditions and parameters
    const { whereClause, dataParams, countParams } = this.buildWhereConditions(
      loanTypeId,
      subProduct,
      bankId
    );

    // Dynamic column selection based on language
    const selectColumns = isKhmer
      ? `
        loan.id,
        loan.loan_sub_type_khr AS loan_sub_type,
        loan.rate_of_interest_usd_khr AS rate_of_interest_usd,
        loan.rate_of_interest_khr_khr AS rate_of_interest_khr,
        loan.rate_of_interest_old_vehicle_usd_khr AS rate_of_interest_old_vehicle_usd,
        loan.rate_of_interest_new_vehicle_usd_khr AS rate_of_interest_new_vehicle_usd,
        loan.vehicle_type_khr AS vehicle_type,
        loan.conditions_khr AS conditions,
        loan.loan_period_khr AS loan_period,
        loan.loan_amount_khr AS loan_amount,
        loan.minimum_loan_amount_usd_khr AS minimum_loan_amount_usd,
        loan.maximum_loan_amount_usd_khr AS maximum_loan_amount_usd,
        loan.minimum_loan_amount_khr_khr AS minimum_loan_amount_khr,
        loan.maximum_loan_amount_khr_khr AS maximum_loan_amount_khr,
        loan.minimum_loan_period_khr AS minimum_loan_period,
        loan.maximum_loan_period_khr AS maximum_loan_period,
        loan.commission,
        loan.created_at,
        loan.updated_at,
        loan.bank_id AS loan_bank_id,
        loan.loanType_id AS loan_loanType_id,
        loan_type.id AS loan_type_id,
        loan_type.name_khr AS loan_type_name,
        loan_type.isMotorLoan AS loan_type_isMotorLoan,
        bank.id AS bank_id,
        bank.bank_name_khr as bank_name,
        bank.type_khr as bank_type
      `
      : `
        loan.id,
        loan.loan_sub_type,
        loan.rate_of_interest_usd,
        loan.rate_of_interest_khr,
        loan.rate_of_interest_old_vehicle_usd,
        loan.rate_of_interest_new_vehicle_usd,
        loan.vehicle_type,
        loan.conditions,
        loan.loan_period,
        loan.loan_amount,
        loan.minimum_loan_amount_usd,
        loan.maximum_loan_amount_usd,
        loan.minimum_loan_amount_khr,
        loan.maximum_loan_amount_khr,
        loan.minimum_loan_period,
        loan.maximum_loan_period,
        loan.commission,
        loan.created_at,
        loan.updated_at,
        loan.bank_id,
        loan.loanType_id,
        loan_type.id AS loan_type_id,
        loan_type.name AS loan_type_name,
        loan_type.isMotorLoan AS loan_type_isMotorLoan,
        bank.id AS bank_id,
        bank.bank_name AS bank_name,
        bank.type AS bank_type
      `;

    const dataQuery = `
      SELECT ${selectColumns}
      FROM loan 
      INNER JOIN loan_type ON loan_type.id = loan.loanType_id
      INNER JOIN bank ON bank.id = loan.bank_id
      ${whereClause}
      ORDER BY loan.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM loan 
      INNER JOIN loan_type ON loan_type.id = loan.loanType_id
      INNER JOIN bank ON bank.id = loan.bank_id
      ${whereClause}
    `;

    // Add pagination parameters to data query
    dataParams.push(limit, offset);

    const [loans, totalRecords] = await Promise.all([
      this.repo.manager.query(dataQuery, dataParams),
      this.repo.manager.query(countQuery, countParams)
    ]);

    if (!loans.length) {
      return {
        message: 'No loans found for the specified criteria.',
        totalRecords: 0,
        currentPage: page,
        totalPages: 0,
        data: [],
      };
    }

    const totalCount = totalRecords[0]?.total || 0;
    const totalPages = Math.ceil(totalCount / limit);

    return {
      message: 'Loans fetched successfully',
      totalRecords: totalCount,
      currentPage: page,
      totalPages: totalPages,
      data: loans,
    };
  } catch (error) {
    console.log(error);
    throw new InternalServerErrorException('Failed to fetch loans', {
      cause: error,
    });
  }
}

private buildWhereConditions(
  loanTypeId?: string,
  subProduct?: string,
  bankId?: string
) {
  let whereClause = 'WHERE 1=1';
  const dataParams: any[] = [];
  const countParams: any[] = [];

  // Add loanTypeId filter if provided
  if (loanTypeId && loanTypeId.trim().length > 0) {
    whereClause += ' AND loan_type.id = ?';
    dataParams.push(loanTypeId.trim());
    countParams.push(loanTypeId.trim());
  }

  // Add subProduct filter if provided
  if (subProduct && subProduct.trim().length > 0) {
    whereClause += ' AND loan.subProduct = ?';
    const sanitizedSubProduct = subProduct.trim();
    dataParams.push(sanitizedSubProduct);
    countParams.push(sanitizedSubProduct);
  }

  // Add bankId filter if provided (optional single bank id)
  if (bankId && bankId.trim().length > 0) {
    whereClause += ' AND bank.id = ?';
    dataParams.push(bankId.trim());
    countParams.push(bankId.trim());
  }

  return { whereClause, dataParams, countParams };
}


  private calculateEmi(principal: number, annualRate: number, tenureInMonths: number): number {
    if (annualRate === 0) {
      return principal / tenureInMonths;
    }
    const monthlyRate = annualRate / (12 * 100);

    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureInMonths)) /
      (Math.pow(1 + monthlyRate, tenureInMonths) - 1);

    return emi;
  }

  // async findOne(id: string): Promise<any> {
  //   try {
  //     const loan = await this.repo.findOne({
  //       where: { id },
  //       relations: ['loan_type'],
  //     });

  //     if (!loan) throw new NotFoundException('Loan not found');

  //     return {
  //       message: 'Loan fetched successfully',
  //       data: loan,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch loan', {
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
                loan.id,
                loan.bank_id,
                loan.loanType_id,
                loan.loan_sub_type_khr,
                loan.rate_of_interest_usd_khr,
                loan.rate_of_interest_khr_khr,
                loan.rate_of_interest_old_vehicle_usd_khr,
                loan.rate_of_interest_new_vehicle_usd_khr,
                loan.vehicle_type_khr,
                loan.conditions_khr,
                loan.loan_period_khr,
                loan.loan_amount_khr,
                loan.minimum_loan_amount_usd_khr,
                loan.maximum_loan_amount_usd_khr,
                loan.minimum_loan_amount_khr_khr,
                loan.maximum_loan_amount_khr_khr,
                loan.minimum_loan_period_khr,
                loan.maximum_loan_period_khr,
                loan.loan_sub_type,
                loan.rate_of_interest_usd,
                loan.rate_of_interest_khr,
                loan.rate_of_interest_old_vehicle_usd,
                loan.rate_of_interest_new_vehicle_usd,
                loan.vehicle_type,
                loan.conditions,
                loan.loan_period,
                loan.loan_amount,
                loan.minimum_loan_amount_usd,
                loan.maximum_loan_amount_usd,
                loan.minimum_loan_amount_khr,
                loan.maximum_loan_amount_khr,
                loan.minimum_loan_period,
                loan.maximum_loan_period,
                loan.commission,
                loan.created_at,
                loan.updated_at,
                loan_type.id as loan_type_id,
                loan_type.name as loan_type_name,
                loan_type.name_khr as loan_type_name_khr,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.bank_name_khr as bank_name_khr,
                bank.type as bank_type,
                bank.type_khr as bank_type_khr
            FROM loan 
            INNER JOIN loan_type ON loan_type.id = loan.loanType_id
            INNER JOIN bank ON bank.id = loan.bank_id
            WHERE loan.id = '${escapedId}'
            LIMIT 1
        `;

      const result = await this.repo.manager.query(query);

      if (!result || result.length === 0) {
        throw new NotFoundException('Loan not found');
      }

      return {
        message: 'Loan fetched successfully',
        data: result[0],
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch loan', { cause: error });
    }
  }

  async update(id: string, dto: UpdateAutoLoanDto): Promise<any> {
    try {
      const loan = await this.repo.findOne({ where: { id } });
      if (!loan) throw new NotFoundException('Loan not found');

      // If `loanType_id` is provided, load the relation
      if (dto.loanType_id) {
        const loanType = await this.loanTypeRepo.findOne({
          where: { id: dto.loanType_id },
        });

        if (!loanType) {
          throw new BadRequestException('Invalid loan type');
        }

        loan.loan_type = loanType;
      }

      // If `bank_id` is provided, load the relation
      if (dto.bank_id) {
        const bank = await this.bankRepo.findOne({
          where: { id: dto.bank_id },
        });

        if (!bank) {
          throw new BadRequestException('Invalid bank');
        }

        loan.bank = bank;
      }

      // Destructure commission fields and relation IDs
      const {
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        loanType_id,
        bank_id,
        ...loanData
      } = dto;

      // Update regular fields
      Object.assign(loan, loanData);

      // Handle commission object update (merge with existing)
      if (commission !== undefined || commission_type !== undefined ||
        commission_part_time !== undefined || commission_type_part_time !== undefined) {

        loan.commission = {
          commission: commission ?? loan.commission?.commission,
          commission_type: commission_type ?? loan.commission?.commission_type,
          commission_part_time: commission_part_time ?? loan.commission?.commission_part_time,
          commission_type_part_time: commission_type_part_time ?? loan.commission?.commission_type_part_time,
        };
      }

      const updated = await this.repo.save(loan);

      return {
        message: 'Loan updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update loan', {
        cause: error,
      });
    }
  }
  // async update(id: number, dto: UpdateAutoLoanDto): Promise<any> {
  //   try {
  //     const loan = await this.repo.findOne({ where: { id } });
  //     if (!loan) throw new NotFoundException('Loan not found');

  //     // If `loan_type_id` is provided, load the relation
  //     if (dto.loanType_id) {
  //       const loanType = await this.loanTypeRepo.findOne({
  //         where: { id: dto.loanType_id },
  //       });

  //       if (!loanType) {
  //         throw new BadRequestException('Invalid loan type');
  //       }

  //       loan.loan_type = loanType;
  //     }

  //     Object.assign(loan, dto);
  //     const updated = await this.repo.save(loan);

  //     return {
  //       message: 'Loan updated successfully',
  //       data: updated,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to update loan', {
  //       cause: error,
  //     });
  //   }
  // }

  async remove(id: string): Promise<any> {
    try {
      const result = await this.repo.delete(id);
      if (result.affected === 0) throw new NotFoundException('Loan not found');
      return {
        message: 'Loan deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete loan', {
        cause: error,
      });
    }
  }
}
