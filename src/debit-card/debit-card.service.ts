import { Injectable, InternalServerErrorException, HttpException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { DebitCard } from './entity/debitCard.entity';
import { CreateDebitCardDto } from './dto/createDebitCardDto';
import * as XLSX from 'xlsx';
import * as path from 'path';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { UpdateDebitCardDto } from './dto/updateDebitCardDto';

@Injectable()
export class DebitCardService {
  constructor(
    @InjectRepository(DebitCard)
    private readonly debitCardRepo: Repository<DebitCard>,

    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>
  ) { }

  // async findAll(
  //   page: number,
  //   limit: number,
  //   language:string,
  //   maxAnnualFees: string,
  //   minDailyPurchaseWithdrawal: string,
  // ): Promise<any> {
  //   try {
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     // Parse filters as floats, fallback 0 where appropriate
  //     const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
  //     const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

  //     // Modified SQL query: don't filter out invalid values, just sort them last
  //     const dataQuery = `
  //       SELECT 
  //         debit_card.*,
  //         bank.id as bank_id,
  //         bank.bank_name as bank_name
  //       FROM debit_card
  //       INNER JOIN bank ON bank.id = debit_card.bank_id
  //       WHERE
  //         (
  //           debit_card.annual_fees_usd IS NULL 
  //           OR debit_card.annual_fees_usd = '' 
  //           OR debit_card.annual_fees_usd = '-' 
  //           OR debit_card.annual_fees_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //         )
  //         AND (
  //           debit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = ''
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = '-'
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //       ORDER BY
  //         -- Primary sort: Count of valid fields (2 valid = 0, 1 valid = 1, 0 valid = 2)
  //         (
  //           CASE 
  //             WHEN debit_card.annual_fees_usd IS NULL 
  //                  OR debit_card.annual_fees_usd IN ('', '-', 'N/A')
  //             THEN 1 ELSE 0
  //           END +
  //           CASE
  //             WHEN debit_card.daily_purchase_withdrawal_amount_usd IS NULL 
  //                  OR debit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A')
  //             THEN 1 ELSE 0
  //           END
  //         ) ASC,

  //         -- Secondary sort: Annual fees (valid values ascending, invalid values last)
  //         CASE 
  //           WHEN debit_card.annual_fees_usd IS NULL 
  //                OR debit_card.annual_fees_usd IN ('', '-', 'N/A')
  //           THEN 1 ELSE 0
  //         END ASC,
  //         CASE
  //           WHEN debit_card.annual_fees_usd IS NOT NULL 
  //                AND debit_card.annual_fees_usd NOT IN ('', '-', 'N/A')
  //           THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
  //           ELSE 0
  //         END ASC,

  //         -- Tertiary sort: Daily purchase/withdrawal (valid values descending, invalid values last)
  //         CASE
  //           WHEN debit_card.daily_purchase_withdrawal_amount_usd IS NULL 
  //                OR debit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A')
  //           THEN 1 ELSE 0
  //         END ASC,
  //         CASE
  //           WHEN debit_card.daily_purchase_withdrawal_amount_usd IS NOT NULL 
  //                AND debit_card.daily_purchase_withdrawal_amount_usd NOT IN ('', '-', 'N/A')
  //           THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
  //           ELSE 0
  //         END DESC,

  //         debit_card.created_at DESC
  //       LIMIT ? OFFSET ?
  //     `;

  //     const countQuery = `
  //       SELECT COUNT(*) as total
  //       FROM debit_card
  //       INNER JOIN bank ON bank.id = debit_card.bank_id
  //       WHERE
  //         (
  //           debit_card.annual_fees_usd IS NULL 
  //           OR debit_card.annual_fees_usd = '' 
  //           OR debit_card.annual_fees_usd = '-' 
  //           OR debit_card.annual_fees_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //         )
  //         AND (
  //           debit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = ''
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = '-'
  //           OR debit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //     `;

  //     const queryParams = [
  //       maxAnnualFeesNum,
  //       minDailyPurchaseWithdrawalNum,
  //       limit,
  //       skip,
  //     ];

  //     const countParams = [maxAnnualFeesNum, minDailyPurchaseWithdrawalNum];

  //     const [debitCards, totalCountResult] = await Promise.all([
  //       this.debitCardRepo.manager.query(dataQuery, queryParams),
  //       this.debitCardRepo.manager.query(countQuery, countParams),
  //     ]);

  //     const totalCount = totalCountResult[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Debit cards fetched successfully',
  //       data: debitCards,
  //       pagination: {
  //         currentPage: page,
  //         limit,
  //         totalRecords: parseInt(totalCount),
  //         totalPages,
  //         hasNextPage,
  //         hasPreviousPage,
  //       },
  //     };
  //   } catch (error) {
  //     console.log('Error in findAll debit cards', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch debit cards', { cause: error });
  //   }
  // }

  // async findAllAdmin(
  //   page: number,
  //   limit: number,
  //   language:string,
  //   bankId?: number,
  //   search?: string
  // ): Promise<any> {
  //   try {
  //     // Validation and defaults
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     // Build dynamic query using QueryBuilder
  //     const queryBuilder = this.debitCardRepo
  //       .createQueryBuilder('debit_card')
  //       .leftJoinAndSelect('debit_card.bank', 'bank')
  //       .select([
  //         'debit_card.id',
  //         'debit_card.card_category',
  //         'debit_card.card_type',
  //         'debit_card.card_name',
  //         'debit_card.annual_fees_usd',
  //         'debit_card.currency_conversion_fees',
  //         'debit_card.daily_purchase_withdrawal_amount_usd',
  //         'debit_card.purchase_withdraw_transaction_count',
  //         'debit_card.card_validity_years',
  //         'debit_card.remark',
  //         'debit_card.created_at',
  //         'debit_card.updated_at',
  //         'debit_card.commission',
  //         'bank.id',
  //         'bank.bank_name'
  //       ]);

  //     // Apply bank_id filter (exact match)
  //     if (bankId && bankId > 0) {
  //       queryBuilder.andWhere('bank.id = :bankId', { bankId });
  //     }

  //     // Apply search filter (matches card_category and card_type only)
  //     if (search && search.trim()) {
  //       queryBuilder.andWhere(`(
  //       LOWER(debit_card.card_category) LIKE LOWER(:search) OR
  //       LOWER(debit_card.card_type) LIKE LOWER(:search)
  //     )`, { search: `%${search.trim()}%` });
  //     }

  //     // Default sorting by created_at DESC
  //     queryBuilder.orderBy('debit_card.created_at', 'DESC');

  //     // Get total count before pagination
  //     const totalCount = await queryBuilder.getCount();

  //     // Apply pagination
  //     const debitCards = await queryBuilder
  //       .skip(skip)
  //       .take(limit)
  //       .getMany();

  //     // Calculate pagination metadata
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Debit cards fetched successfully',
  //       data: debitCards,
  //       pagination: {
  //         currentPage: page,
  //         limit,
  //         totalRecords: totalCount,
  //         totalPages,
  //         hasNextPage,
  //         hasPreviousPage,
  //       },
  //     };
  //   } catch (error) {
  //     console.log('Error in findAll debit cards', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch debit cards', { cause: error });
  //   }
  // }

  async findAll(
    page: number,
    limit: number,
    language: string,
    maxAnnualFees: string,
    minDailyPurchaseWithdrawal: string,
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';

      if (page < 1) page = 1;
      if (limit < 1) limit = 10;
      if (limit > 100) limit = 100;

      const skip = (page - 1) * limit;

      // Parse filters as floats, fallback 0 where appropriate
      const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
      const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

      // Dynamic column names based on language
      const annualFeesCol = isKhmer ? 'annual_fees_usd_khr' : 'annual_fees_usd';
      const dailyPurchaseCol = isKhmer ? 'daily_purchase_withdrawal_amount_usd_khr' : 'daily_purchase_withdrawal_amount_usd';

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          debit_card.id,
          debit_card.card_category_khr AS card_category,
          debit_card.card_type_khr AS card_type,
          debit_card.card_name_khr AS card_name,
          debit_card.annual_fees_usd_khr AS annual_fees_usd,
          debit_card.currency_conversion_fees_khr AS currency_conversion_fees,
          debit_card.daily_purchase_withdrawal_amount_usd_khr AS daily_purchase_withdrawal_amount_usd,
          debit_card.purchase_withdraw_transaction_count_khr AS purchase_withdraw_transaction_count,
          debit_card.card_validity_years_khr AS card_validity_years,
          debit_card.remark_khr AS remark,
          debit_card.commission,
          debit_card.created_at,
          debit_card.updated_at,
          debit_card.bank_id AS debit_card_bank_id,
          bank.id AS bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type
        `
        : `
          debit_card.id,
          debit_card.card_category,
          debit_card.card_type,
          debit_card.card_name,
          debit_card.annual_fees_usd,
          debit_card.currency_conversion_fees,
          debit_card.daily_purchase_withdrawal_amount_usd,
          debit_card.purchase_withdraw_transaction_count,
          debit_card.card_validity_years,
          debit_card.remark,
          debit_card.commission,
          debit_card.created_at,
          debit_card.updated_at,
          debit_card.bank_id,
          bank.id AS bank_id,
          bank.bank_name AS bank_name
        `;

      const dataQuery = `
      SELECT ${selectColumns}
      FROM debit_card
      INNER JOIN bank ON bank.id = debit_card.bank_id
      WHERE
        (
          debit_card.${annualFeesCol} IS NULL 
          OR debit_card.${annualFeesCol} = '' 
          OR debit_card.${annualFeesCol} = '-' 
          OR debit_card.${annualFeesCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
        )
        AND (
          debit_card.${dailyPurchaseCol} IS NULL
          OR debit_card.${dailyPurchaseCol} = ''
          OR debit_card.${dailyPurchaseCol} = '-'
          OR debit_card.${dailyPurchaseCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
      ORDER BY
        -- Primary sort: Count of valid fields (2 valid = 0, 1 valid = 1, 0 valid = 2)
        (
          CASE 
            WHEN debit_card.${annualFeesCol} IS NULL 
                 OR debit_card.${annualFeesCol} IN ('', '-', 'N/A')
            THEN 1 ELSE 0
          END +
          CASE
            WHEN debit_card.${dailyPurchaseCol} IS NULL 
                 OR debit_card.${dailyPurchaseCol} IN ('', '-', 'N/A')
            THEN 1 ELSE 0
          END
        ) ASC,
        
        -- Secondary sort: Annual fees (valid values ascending, invalid values last)
        CASE 
          WHEN debit_card.${annualFeesCol} IS NULL 
               OR debit_card.${annualFeesCol} IN ('', '-', 'N/A')
          THEN 1 ELSE 0
        END ASC,
        CASE
          WHEN debit_card.${annualFeesCol} IS NOT NULL 
               AND debit_card.${annualFeesCol} NOT IN ('', '-', 'N/A')
          THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
          ELSE 0
        END ASC,
        
        -- Tertiary sort: Daily purchase/withdrawal (valid values descending, invalid values last)
        CASE
          WHEN debit_card.${dailyPurchaseCol} IS NULL 
               OR debit_card.${dailyPurchaseCol} IN ('', '-', 'N/A')
          THEN 1 ELSE 0
        END ASC,
        CASE
          WHEN debit_card.${dailyPurchaseCol} IS NOT NULL 
               AND debit_card.${dailyPurchaseCol} NOT IN ('', '-', 'N/A')
          THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
          ELSE 0
        END DESC,
        
        debit_card.created_at DESC
      LIMIT ? OFFSET ?
    `;

      const countQuery = `
      SELECT COUNT(*) AS total
      FROM debit_card
      INNER JOIN bank ON bank.id = debit_card.bank_id
      WHERE
        (
          debit_card.${annualFeesCol} IS NULL 
          OR debit_card.${annualFeesCol} = '' 
          OR debit_card.${annualFeesCol} = '-' 
          OR debit_card.${annualFeesCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
        )
        AND (
          debit_card.${dailyPurchaseCol} IS NULL
          OR debit_card.${dailyPurchaseCol} = ''
          OR debit_card.${dailyPurchaseCol} = '-'
          OR debit_card.${dailyPurchaseCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(debit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
    `;

      const queryParams = [
        maxAnnualFeesNum,
        minDailyPurchaseWithdrawalNum,
        limit,
        skip,
      ];

      const countParams = [maxAnnualFeesNum, minDailyPurchaseWithdrawalNum];

      const [debitCards, totalCountResult] = await Promise.all([
        this.debitCardRepo.manager.query(dataQuery, queryParams),
        this.debitCardRepo.manager.query(countQuery, countParams),
      ]);

      const totalCount = totalCountResult[0]?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'Debit cards fetched successfully',
        data: debitCards,
        pagination: {
          currentPage: page,
          limit,
          totalRecords: parseInt(totalCount),
          totalPages,
          hasNextPage,
          hasPreviousPage,
        },
      };
    } catch (error) {
      console.log('Error in findAll debit cards', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch debit cards', { cause: error });
    }
  }

  // async findAllAdmin(
  //   page: number,
  //   limit: number,
  //   language: string,
  //   bankId?: number,
  //   search?: string
  // ): Promise<any> {
  //   try {
  //     const isKhmer = language?.toUpperCase() === 'KHR';

  //     // Validation and defaults
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     // Dynamic column names based on language
  //     const cardCategoryCol = isKhmer ? 'debit_card.card_category_khr' : 'debit_card.card_category';
  //     const cardTypeCol = isKhmer ? 'debit_card.card_type_khr' : 'debit_card.card_type';

  //     // Build dynamic query using QueryBuilder with conditional select
  //     const selectFields = isKhmer
  //       ? [
  //         'debit_card.id',
  //         'debit_card.card_category_khr',
  //         'debit_card.card_type_khr',
  //         'debit_card.card_name_khr',
  //         'debit_card.annual_fees_usd_khr',
  //         'debit_card.currency_conversion_fees_khr',
  //         'debit_card.daily_purchase_withdrawal_amount_usd_khr',
  //         'debit_card.purchase_withdraw_transaction_count_khr',
  //         'debit_card.card_validity_years_khr',
  //         'debit_card.remark_khr',
  //         'debit_card.created_at',
  //         'debit_card.updated_at',
  //         'debit_card.commission',
  //         'bank.id',
  //         'bank.bank_name_khr as bank_name',
  //         'bank.type_khr as bank_type'
  //       ]
  //       : [
  //         'debit_card.id',
  //         'debit_card.card_category',
  //         'debit_card.card_type',
  //         'debit_card.card_name',
  //         'debit_card.annual_fees_usd',
  //         'debit_card.currency_conversion_fees',
  //         'debit_card.daily_purchase_withdrawal_amount_usd',
  //         'debit_card.purchase_withdraw_transaction_count',
  //         'debit_card.card_validity_years',
  //         'debit_card.remark',
  //         'debit_card.created_at',
  //         'debit_card.updated_at',
  //         'debit_card.commission',
  //         'bank.id',
  //         'bank.bank_name'
  //       ];

  //     const queryBuilder = this.debitCardRepo
  //       .createQueryBuilder('debit_card')
  //       .leftJoinAndSelect('debit_card.bank', 'bank')
  //       .select(selectFields);

  //     // Apply bank_id filter (exact match)
  //     if (bankId && bankId > 0) {
  //       queryBuilder.andWhere('bank.id = :bankId', { bankId });
  //     }

  //     // Apply search filter (matches card_category and card_type only)
  //     if (search && search.trim()) {
  //       queryBuilder.andWhere(`(
  //       LOWER(${cardCategoryCol}) LIKE LOWER(:search) OR
  //       LOWER(${cardTypeCol}) LIKE LOWER(:search)
  //     )`, { search: `%${search.trim()}%` });
  //     }

  //     // Default sorting by created_at DESC
  //     queryBuilder.orderBy('debit_card.created_at', 'DESC');

  //     // Get total count before pagination
  //     const totalCount = await queryBuilder.getCount();

  //     // Apply pagination
  //     const debitCards = await queryBuilder
  //       .skip(skip)
  //       .take(limit)
  //       .getRawMany();

  //     // Map raw results to proper aliases for consistent response
  //     const mappedData = debitCards.map(card => {
  //       if (isKhmer) {
  //         return {
  //           id: card.debit_card_id,
  //           card_category: card.debit_card_card_category_khr,
  //           card_type: card.debit_card_card_type_khr,
  //           card_name: card.debit_card_card_name_khr,
  //           annual_fees_usd: card.debit_card_annual_fees_usd_khr,
  //           currency_conversion_fees: card.debit_card_currency_conversion_fees_khr,
  //           daily_purchase_withdrawal_amount_usd: card.debit_card_daily_purchase_withdrawal_amount_usd_khr,
  //           purchase_withdraw_transaction_count: card.debit_card_purchase_withdraw_transaction_count_khr,
  //           card_validity_years: card.debit_card_card_validity_years_khr,
  //           remark: card.debit_card_remark_khr,
  //           commission: card.debit_card_commission,
  //           created_at: card.debit_card_created_at,
  //           updated_at: card.debit_card_updated_at,
  //           bank: {
  //             id: card.bank_id,
  //             bank_name: card.bank_bank_name
  //           }
  //         };
  //       } else {
  //         return {
  //           id: card.debit_card_id,
  //           card_category: card.debit_card_card_category,
  //           card_type: card.debit_card_card_type,
  //           card_name: card.debit_card_card_name,
  //           annual_fees_usd: card.debit_card_annual_fees_usd,
  //           currency_conversion_fees: card.debit_card_currency_conversion_fees,
  //           daily_purchase_withdrawal_amount_usd: card.debit_card_daily_purchase_withdrawal_amount_usd,
  //           purchase_withdraw_transaction_count: card.debit_card_purchase_withdraw_transaction_count,
  //           card_validity_years: card.debit_card_card_validity_years,
  //           remark: card.debit_card_remark,
  //           commission: card.debit_card_commission,
  //           created_at: card.debit_card_created_at,
  //           updated_at: card.debit_card_updated_at,
  //           bank: {
  //             id: card.bank_id,
  //             bank_name: card.bank_bank_name
  //           }
  //         };
  //       }
  //     });

  //     // Calculate pagination metadata
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Debit cards fetched successfully',
  //       data: mappedData,
  //       pagination: {
  //         currentPage: page,
  //         limit,
  //         totalRecords: totalCount,
  //         totalPages,
  //         hasNextPage,
  //         hasPreviousPage,
  //       },
  //     };
  //   } catch (error) {
  //     console.log('Error in findAll debit cards', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch debit cards', { cause: error });
  //   }
  // }

  async findAllAdmin(
    page: number,
    limit: number,
    language: string,
    bankId?: string,
    search?: string
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';

      // Validation and defaults
      if (page < 1) page = 1;
      if (limit < 1) limit = 10;
      if (limit > 100) limit = 100;

      const skip = (page - 1) * limit;

      // Dynamic column names based on language for WHERE clause
      const cardCategoryCol = isKhmer ? 'card_category_khr' : 'card_category';
      const cardTypeCol = isKhmer ? 'card_type_khr' : 'card_type';

      // Build WHERE conditions dynamically
      const whereConditions: string[] = [];
      const queryParams: any[] = [];
      const countParams: any[] = [];

      // Apply bank_id filter
      if (bankId) {
        whereConditions.push('bank.id = ?');
        queryParams.push(bankId);
        countParams.push(bankId);
      }

      // Apply search filter (matches card_category and card_type only)
      if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        whereConditions.push(`(
        LOWER(debit_card.${cardCategoryCol}) LIKE LOWER(?) OR
        LOWER(debit_card.${cardTypeCol}) LIKE LOWER(?)
      )`);
        queryParams.push(searchTerm, searchTerm);
        countParams.push(searchTerm, searchTerm);
      }

      const whereClause = whereConditions.length > 0
        ? 'WHERE ' + whereConditions.join(' AND ')
        : '';

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          debit_card.id,
          debit_card.card_category_khr AS card_category,
          debit_card.card_type_khr AS card_type,
          debit_card.card_name_khr AS card_name,
          debit_card.annual_fees_usd_khr AS annual_fees_usd,
          debit_card.currency_conversion_fees_khr AS currency_conversion_fees,
          debit_card.daily_purchase_withdrawal_amount_usd_khr AS daily_purchase_withdrawal_amount_usd,
          debit_card.purchase_withdraw_transaction_count_khr AS purchase_withdraw_transaction_count,
          debit_card.card_validity_years_khr AS card_validity_years,
          debit_card.remark_khr AS remark,
          debit_card.commission,
          debit_card.created_at,
          debit_card.updated_at,
          debit_card.bank_id AS debit_card_bank_id,
          bank.id AS bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type
        `
        : `
          debit_card.id,
          debit_card.card_category,
          debit_card.card_type,
          debit_card.card_name,
          debit_card.annual_fees_usd,
          debit_card.currency_conversion_fees,
          debit_card.daily_purchase_withdrawal_amount_usd,
          debit_card.purchase_withdraw_transaction_count,
          debit_card.card_validity_years,
          debit_card.remark,
          debit_card.commission,
          debit_card.created_at,
          debit_card.updated_at,
          debit_card.bank_id,
          bank.id AS bank_id,
          bank.bank_name AS bank_name
        `;

      const dataQuery = `
      SELECT ${selectColumns}
      FROM debit_card
      INNER JOIN bank ON bank.id = debit_card.bank_id
      ${whereClause}
      ORDER BY debit_card.created_at DESC
      LIMIT ? OFFSET ?
    `;

      const countQuery = `
      SELECT COUNT(*) AS total
      FROM debit_card
      INNER JOIN bank ON bank.id = debit_card.bank_id
      ${whereClause}
    `;

      // Add pagination parameters to data query
      queryParams.push(limit, skip);

      const [debitCards, totalCountResult] = await Promise.all([
        this.debitCardRepo.manager.query(dataQuery, queryParams),
        this.debitCardRepo.manager.query(countQuery, countParams)
      ]);

      const totalCount = totalCountResult[0]?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'Debit cards fetched successfully',
        data: debitCards,
        pagination: {
          currentPage: page,
          limit,
          totalRecords: totalCount,
          totalPages,
          hasNextPage,
          hasPreviousPage,
        },
      };
    } catch (error) {
      console.log('Error in findAll debit cards', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch debit cards', { cause: error });
    }
  }


  // async create(createDebitCardDto: CreateDebitCardDto): Promise<DebitCard> {
  //   try {
  //     const debitCard = this.debitCardRepo.create(createDebitCardDto);
  //     return await this.debitCardRepo.save(debitCard);
  //   } catch (error) {
  //     console.log('Error in creating debit card', error);
  //     throw new InternalServerErrorException('Failed to create debit card', { cause: error });
  //   }
  // }

  // async create(createDebitCardDto: CreateDebitCardDto): Promise<DebitCard> {
  //   try {
  //     const { bank_id, ...debitCardData } = createDebitCardDto;

  //     // Create entity with direct bank relationship assignment
  //     const debitCard = this.debitCardRepo.create({
  //       ...debitCardData,
  //       bank: { id: bank_id }
  //     });

  //     return await this.debitCardRepo.save(debitCard);
  //   } catch (error) {
  //     console.log('Error in creating debit card', error);
  //     throw new InternalServerErrorException('Failed to create debit card', { cause: error });
  //   }
  // }

  async create(createDebitCardDto: CreateDebitCardDto): Promise<DebitCard> {
    try {
      const {
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...debitCardData
      } = createDebitCardDto;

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

      // Create entity with direct bank relationship assignment
      const debitCard = this.debitCardRepo.create({
        ...debitCardData,
        commission: commissionData,
        bank: { id: bank_id }
      });

      return await this.debitCardRepo.save(debitCard);
    } catch (error) {
      console.log('Error in creating debit card', error);
      throw new InternalServerErrorException('Failed to create debit card', { cause: error });
    }
  }

  async uploadDebitCards(): Promise<any> {
    try {
      console.log("Starting debit card info upload");

      const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
      const workbook = XLSX.readFile(absolutePath);

      const sheetName = "Sheet6";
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
        console.log(bankName)
        if (!bankName) {
          // console.log("Missing bank name in row:", typedItem);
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
          // console.log("Bank not found:", bankName);
          continue;
        }

        const debitCard = this.debitCardRepo.create({
          card_category: typedItem["Card Category"]?.toString() || "",
          card_type: typedItem["Card Type"]?.toString() || "",
          card_name: typedItem["Card Name"]?.toString() || "",
          annual_fees_usd: typedItem["Annual Fees (USD)"]?.toString() || "",
          currency_conversion_fees: typedItem["Currency Conversion Fees"]?.toString() || "",
          daily_purchase_withdrawal_amount_usd: typedItem["Daily Purchase​ + Withdrawl Amount (USD)"]?.toString() || "",
          purchase_withdraw_transaction_count: typedItem["Purchase/Withdraw Transcation (Count)"]?.toString() || "",
          card_validity_years: typedItem["Card Validty (Years)"]?.toString() || "",
          remark: typedItem["Remark"]?.toString() || "",
          bank: { id: bank.id },
        });
        console.log(debitCard);

        processedRecords.push(debitCard as never);
      }

      if (processedRecords.length > 0) {
        await this.debitCardRepo.save(processedRecords);
      }
      // console.log("Sample record:", jsonData[0]);
      // console.log("Missing banks:", missingBanks);
      // console.log("Processed records:", processedRecords.length);

      return {
        message: "Debit card info upload successful",
        processedCount: processedRecords.length,
        missingBanks: missingBanks,
        totalRecords: jsonData.length,
      };

    } catch (error) {
      console.error("Upload error:", error);
      throw new InternalServerErrorException('Failed to upload debit card info', {
        cause: error,
      });
    }
  }
  // async findOne(id: string): Promise<DebitCard> {
  //   try {
  //     if (!id ) {
  //       throw new BadRequestException('Invalid debit card ID');
  //     }

  //     const debitCard = await this.debitCardRepo.findOne({
  //       where: { id },
  //       relations: ['bank'], // Include bank details
  //     });

  //     if (!debitCard) {
  //       throw new NotFoundException(`Debit card with ID ${id} not found`);
  //     }

  //     return debitCard;
  //   } catch (error) {
  //     console.log('Error in findOne debit card', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch debit card', { cause: error });
  //   }
  // }

  async findOne(id: string, language: string = "ENG"): Promise<DebitCard> {
    try {
      if (!id) {
        throw new BadRequestException('Invalid debit card ID');
      }

      // Escape ID for basic SQL injection prevention (consider using parameterized queries for safety)
      const escapedId = id.replace(/'/g, "''");

      // SQL query selecting all debit_card fields (English and Khmer) and bank fields with aliases including Khmer fields
      const query = `
            SELECT 
                debit_card.id,
                debit_card.card_category_khr,
                debit_card.card_type_khr,
                debit_card.card_name_khr,
                debit_card.annual_fees_usd_khr,
                debit_card.currency_conversion_fees_khr,
                debit_card.daily_purchase_withdrawal_amount_usd_khr,
                debit_card.purchase_withdraw_transaction_count_khr,
                debit_card.card_validity_years_khr,
                debit_card.remark_khr,
                debit_card.card_category,
                debit_card.card_type,
                debit_card.card_name,
                debit_card.annual_fees_usd,
                debit_card.currency_conversion_fees,
                debit_card.daily_purchase_withdrawal_amount_usd,
                debit_card.purchase_withdraw_transaction_count,
                debit_card.card_validity_years,
                debit_card.remark,
                debit_card.commission,
                debit_card.created_at,
                debit_card.updated_at,
                debit_card.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.bank_name_khr as bank_name_khr,
                bank.type as bank_type,
                bank.type_khr as bank_type_khr
            FROM debit_card 
            INNER JOIN bank ON bank.id = debit_card.bank_id
            WHERE debit_card.id = '${escapedId}'
            LIMIT 1
        `;

      const result = await this.debitCardRepo.manager.query(query);

      if (!result || result.length === 0) {
        throw new NotFoundException(`Debit card with ID ${id} not found`);
      }

      return result[0];
    } catch (error) {
      console.error('Error in findOne debit card', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch debit card', { cause: error });
    }
  }

  // async update(id: number, updateDebitCardDto: UpdateDebitCardDto) {
  //   try {
  //     if (!id || id <= 0) {
  //       throw new BadRequestException('Invalid debit card ID');
  //     }

  //     // Separate bank_id from other fields
  //     const { bank_id, ...otherFields } = updateDebitCardDto;

  //     // Update non-relationship fields first
  //     if (Object.keys(otherFields).length > 0) {
  //       const result = await this.debitCardRepo
  //         .createQueryBuilder()
  //         .update(DebitCard)
  //         .set(otherFields)
  //         .where('id = :id', { id })
  //         .execute();

  //       if (result.affected === 0) {
  //         throw new NotFoundException(`Debit card with ID ${id} not found`);
  //       }
  //     }

  //     // Update bank relationship separately if bank_id is provided
  //     if (bank_id !== undefined) {
  //       // Verify the bank exists first
  //       const bankExists = await this.bankRepo.findOne({
  //         where: { id: bank_id }
  //       });

  //       if (!bankExists) {
  //         throw new NotFoundException(`Bank with ID ${bank_id} not found`);
  //       }

  //       // Update the bank relationship using raw SQL
  //       await this.debitCardRepo.manager.query(
  //         'UPDATE debit_card SET bank_id = ? WHERE id = ?',
  //         [bank_id, id]
  //       );
  //     }

  //     // Fetch updated record with relations
  //     const updatedCard = await this.debitCardRepo.findOne({
  //       where: { id },
  //       relations: ['bank'],
  //     });

  //     if (!updatedCard) {
  //       throw new NotFoundException(`Debit card with ID ${id} not found`);
  //     }

  //     return updatedCard;
  //   } catch (error) {
  //     console.log('Error in updating debit card', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to update debit card', { cause: error });
  //   }
  // }

  async update(id: string, updateDebitCardDto: UpdateDebitCardDto) {
    try {
      if (!id) {
        throw new BadRequestException('Invalid debit card ID');
      }

      // Fetch existing card to merge commission data
      const existingCard = await this.debitCardRepo.findOne({
        where: { id }
      });

      if (!existingCard) {
        throw new NotFoundException(`Debit card with ID ${id} not found`);
      }

      // Separate bank_id and commission fields from other fields
      const {
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...otherFields
      } = updateDebitCardDto;

      // Prepare update object
      const updateData: any = { ...otherFields };

      // Handle commission object update (merge with existing)
      if (commission !== undefined || commission_type !== undefined ||
        commission_part_time !== undefined || commission_type_part_time !== undefined) {

        updateData.commission = {
          commission: commission ?? existingCard.commission?.commission,
          commission_type: commission_type ?? existingCard.commission?.commission_type,
          commission_part_time: commission_part_time ?? existingCard.commission?.commission_part_time,
          commission_type_part_time: commission_type_part_time ?? existingCard.commission?.commission_type_part_time,
        };
      }

      // Update non-relationship fields first
      if (Object.keys(updateData).length > 0) {
        const result = await this.debitCardRepo
          .createQueryBuilder()
          .update(DebitCard)
          .set(updateData)
          .where('id = :id', { id })
          .execute();

        if (result.affected === 0) {
          throw new NotFoundException(`Debit card with ID ${id} not found`);
        }
      }

      // Update bank relationship separately if bank_id is provided
      if (bank_id !== undefined) {
        // Verify the bank exists first
        const bankExists = await this.bankRepo.findOne({
          where: { id: bank_id }
        });

        if (!bankExists) {
          throw new NotFoundException(`Bank with ID ${bank_id} not found`);
        }

        // Update the bank relationship using raw SQL
        await this.debitCardRepo.manager.query(
          'UPDATE debit_card SET bank_id = ? WHERE id = ?',
          [bank_id, id]
        );
      }

      // Fetch updated record with relations
      const updatedCard = await this.debitCardRepo.findOne({
        where: { id },
        relations: ['bank'],
      });

      if (!updatedCard) {
        throw new NotFoundException(`Debit card with ID ${id} not found`);
      }

      return updatedCard;
    } catch (error) {
      console.log('Error in updating debit card', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update debit card', { cause: error });
    }
  }

  async delete(id: string): Promise<{ message: string; deletedCard: DebitCard }> {
    try {
      if (!id) {
        throw new BadRequestException('Invalid debit card ID');
      }

      // Get the debit card before deletion for response
      const debitCardToDelete = await this.findOne(id);

      // Delete the debit card
      const deleteResult = await this.debitCardRepo.delete(id);

      if (deleteResult.affected === 0) {
        throw new NotFoundException(`Debit card with ID ${id} not found`);
      }

      return {
        message: 'Debit card deleted successfully',
        deletedCard: debitCardToDelete,
      };
    } catch (error) {
      console.log('Error in deleting debit card', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete debit card', { cause: error });
    }
  }

  // Alternative soft delete method (if you want to implement soft deletes)
  async softDelete(id: string): Promise<{ message: string }> {
    try {
      if (!id) {
        throw new BadRequestException('Invalid debit card ID');
      }

      // Check if debit card exists
      await this.findOne(id);

      // Soft delete the debit card
      const softDeleteResult = await this.debitCardRepo.softDelete(id);

      if (softDeleteResult.affected === 0) {
        throw new NotFoundException(`Debit card with ID ${id} not found`);
      }

      return {
        message: 'Debit card soft deleted successfully',
      };
    } catch (error) {
      console.log('Error in soft deleting debit card', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to soft delete debit card', { cause: error });
    }
  }
}
