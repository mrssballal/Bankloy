import { Injectable, InternalServerErrorException, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Raw } from 'typeorm';
import * as path from 'path';
import * as XLSX from 'xlsx';
import { CreditCard } from './entity/creditCard.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { CreateCreditCardDto } from './dtos/createCreditCardDto';

@Injectable()
export class CreditCardService {
  constructor(
    @InjectRepository(CreditCard)
    private readonly creditCardRepo: Repository<CreditCard>,

    @InjectRepository(Bank)
    private readonly bankRepo: Repository<Bank>,
  ) { }

  // async findAll(
  //   page: number,
  //   limit: number,
  //   maxAnnualFees: string,
  //   minCreditLimit: string,
  //   minDailyPurchaseWithdrawal: string,
  // ): Promise<any> {
  //   try {
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
  //     const minCreditLimitNum = parseFloat(minCreditLimit) || 0;
  //     const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

  //     const dataQuery = `
  //       SELECT 
  //         credit_card.*,
  //         bank.id as bank_id,
  //         bank.bank_name as bank_name
  //       FROM credit_card
  //       INNER JOIN bank ON bank.id = credit_card.bank_id
  //       WHERE
  //         (
  //           credit_card.annual_fees_usd IS NULL
  //           OR credit_card.annual_fees_usd = ''
  //           OR credit_card.annual_fees_usd = '-'
  //           OR credit_card.annual_fees_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //         )
  //         AND (
  //           credit_card.credit_limit_offer IS NULL
  //           OR credit_card.credit_limit_offer = ''
  //           OR credit_card.credit_limit_offer = '-'
  //           OR credit_card.credit_limit_offer = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //         AND (
  //           credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //       ORDER BY
  //         -- Primary sort: Count of valid fields (3 valid = 0, 2 valid = 1, 1 valid = 2, 0 valid = 3)
  //         (
  //           CASE 
  //             WHEN credit_card.annual_fees_usd IS NULL 
  //                  OR credit_card.annual_fees_usd IN ('', '-', 'N/A')
  //             THEN 1 ELSE 0
  //           END +
  //           CASE
  //             WHEN credit_card.credit_limit_offer IS NULL 
  //                  OR credit_card.credit_limit_offer IN ('', '-', 'N/A')
  //             THEN 1 ELSE 0
  //           END +
  //           CASE
  //             WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL 
  //                  OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A')
  //             THEN 1 ELSE 0
  //           END
  //         ) ASC,

  //         -- Secondary sort: Annual fees (valid values ascending, invalid values last)
  //         CASE 
  //           WHEN credit_card.annual_fees_usd IS NULL 
  //                OR credit_card.annual_fees_usd IN ('', '-', 'N/A')
  //           THEN 1 ELSE 0
  //         END ASC,
  //         CASE
  //           WHEN credit_card.annual_fees_usd IS NOT NULL 
  //                AND credit_card.annual_fees_usd NOT IN ('', '-', 'N/A')
  //           THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
  //           ELSE 0
  //         END ASC,

  //         -- Tertiary sort: Credit limit (valid values descending, invalid values last)
  //         CASE
  //           WHEN credit_card.credit_limit_offer IS NULL 
  //                OR credit_card.credit_limit_offer IN ('', '-', 'N/A')
  //           THEN 1 ELSE 0
  //         END ASC,
  //         CASE
  //           WHEN credit_card.credit_limit_offer IS NOT NULL 
  //                AND credit_card.credit_limit_offer NOT IN ('', '-', 'N/A')
  //           THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
  //           ELSE 0
  //         END DESC,

  //         -- Quaternary sort: Daily purchase/withdrawal (valid values descending, invalid values last)
  //         CASE
  //           WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL 
  //                OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A')
  //           THEN 1 ELSE 0
  //         END ASC,
  //         CASE
  //           WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NOT NULL 
  //                AND credit_card.daily_purchase_withdrawal_amount_usd NOT IN ('', '-', 'N/A')
  //           THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2))
  //           ELSE 0
  //         END DESC,

  //         credit_card.created_at DESC
  //       LIMIT ? OFFSET ?  
  //     `;

  //     const countQuery = `
  //       SELECT COUNT(*) as total
  //       FROM credit_card
  //       INNER JOIN bank ON bank.id = credit_card.bank_id
  //       WHERE
  //         (
  //           credit_card.annual_fees_usd IS NULL
  //           OR credit_card.annual_fees_usd = ''
  //           OR credit_card.annual_fees_usd = '-'
  //           OR credit_card.annual_fees_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //         )
  //         AND (
  //           credit_card.credit_limit_offer IS NULL
  //           OR credit_card.credit_limit_offer = ''
  //           OR credit_card.credit_limit_offer = '-'
  //           OR credit_card.credit_limit_offer = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //         AND (
  //           credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //           OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //           OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //         )
  //     `;

  //     const queryParams = [
  //       maxAnnualFeesNum,
  //       minCreditLimitNum,
  //       minDailyPurchaseWithdrawalNum,
  //       limit,
  //       skip,
  //     ];

  //     const countParams = [
  //       maxAnnualFeesNum,
  //       minCreditLimitNum,
  //       minDailyPurchaseWithdrawalNum,
  //     ];

  //     const [creditCards, countResult] = await Promise.all([
  //       this.creditCardRepo.manager.query(dataQuery, queryParams),
  //       this.creditCardRepo.manager.query(countQuery, countParams),
  //     ]);

  //     const totalCount = countResult[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Credit cards fetched successfully',
  //       data: creditCards,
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
  //     console.error('Error in findAll credit cards:', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch credit cards', { cause: error });
  //   }
  // }

  // async findAll(
  //   page: number,
  //   limit: number,
  //   maxAnnualFees: string,
  //   minCreditLimit: string,
  //   minDailyPurchaseWithdrawal: string,
  //   bankId?: string, 
  // ): Promise<any> {
  //   try {
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
  //     const minCreditLimitNum = parseFloat(minCreditLimit) || 0;
  //     const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

  //     // Add bank filter condition
  //     const bankFilter = bankId ? `AND bank.id = ?` : '';

  //     const dataQuery = `
  //     SELECT 
  //       credit_card.*,
  //       bank.id as bank_id,
  //       bank.bank_name as bank_name
  //     FROM credit_card
  //     INNER JOIN bank ON bank.id = credit_card.bank_id
  //     WHERE
  //       (
  //         credit_card.annual_fees_usd IS NULL
  //         OR credit_card.annual_fees_usd = ''
  //         OR credit_card.annual_fees_usd = '-'
  //         OR credit_card.annual_fees_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //       )
  //       AND (
  //         credit_card.credit_limit_offer IS NULL
  //         OR credit_card.credit_limit_offer = ''
  //         OR credit_card.credit_limit_offer = '-'
  //         OR credit_card.credit_limit_offer = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       AND (
  //         credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       ${bankFilter}
  //     ORDER BY
  //       -- same ordering logic as before
  //       (
  //         CASE WHEN credit_card.annual_fees_usd IS NULL OR credit_card.annual_fees_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
  //         CASE WHEN credit_card.credit_limit_offer IS NULL OR credit_card.credit_limit_offer IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
  //         CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END
  //       ) ASC,
  //       CASE WHEN credit_card.annual_fees_usd IS NULL OR credit_card.annual_fees_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.annual_fees_usd IS NOT NULL AND credit_card.annual_fees_usd NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END ASC,
  //       CASE WHEN credit_card.credit_limit_offer IS NULL OR credit_card.credit_limit_offer IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.credit_limit_offer IS NOT NULL AND credit_card.credit_limit_offer NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
  //       CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NOT NULL AND credit_card.daily_purchase_withdrawal_amount_usd NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
  //       credit_card.created_at DESC
  //     LIMIT ? OFFSET ?
  //   `;

  //     const countQuery = `
  //     SELECT COUNT(*) as total
  //     FROM credit_card
  //     INNER JOIN bank ON bank.id = credit_card.bank_id
  //     WHERE
  //       (
  //         credit_card.annual_fees_usd IS NULL
  //         OR credit_card.annual_fees_usd = ''
  //         OR credit_card.annual_fees_usd = '-'
  //         OR credit_card.annual_fees_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //       )
  //       AND (
  //         credit_card.credit_limit_offer IS NULL
  //         OR credit_card.credit_limit_offer = ''
  //         OR credit_card.credit_limit_offer = '-'
  //         OR credit_card.credit_limit_offer = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       AND (
  //         credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       ${bankFilter}
  //   `;

  //     const queryParams = bankId
  //       ? [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum, bankId, limit, skip]
  //       : [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum, limit, skip];

  //     const countParams = bankId
  //       ? [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum, bankId]
  //       : [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum];

  //     const [creditCards, countResult] = await Promise.all([
  //       this.creditCardRepo.manager.query(dataQuery, queryParams),
  //       this.creditCardRepo.manager.query(countQuery, countParams),
  //     ]);

  //     const totalCount = countResult[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Credit cards fetched successfully',
  //       data: creditCards,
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
  //     console.error('Error in findAll credit cards:', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch credit cards', { cause: error });
  //   }
  // }

  // async findAll(
  //   page: number,
  //   limit: number,
  //   language:string,
  //   maxAnnualFees: string,
  //   minCreditLimit: string,
  //   minDailyPurchaseWithdrawal: string,
  //   bankId?: string,
  //   search?: string, // Single search parameter for both card_name and card_category
  // ): Promise<any> {
  //   try {
  //     if (page < 1) page = 1;
  //     if (limit < 1) limit = 10;
  //     if (limit > 100) limit = 100;

  //     const skip = (page - 1) * limit;

  //     const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
  //     const minCreditLimitNum = parseFloat(minCreditLimit) || 0;
  //     const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

  //     // Build dynamic filters
  //     const filters: string[] = [];
  //     const queryParams: any[] = [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum];
  //     const countParams: any[] = [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum];

  //     // Add bank filter
  //     if (bankId && bankId.trim() !== '') {
  //       filters.push('AND bank.id = ?');
  //       queryParams.push(bankId);
  //       countParams.push(bankId);
  //     }

  //     // Add search filter for both card_name and card_category using OR condition
  //     if (search && search.trim() !== '') {
  //       const searchTerm = `%${search.trim()}%`;
  //       filters.push('AND (credit_card.card_name LIKE ? OR credit_card.card_category LIKE ?)');
  //       queryParams.push(searchTerm, searchTerm);
  //       countParams.push(searchTerm, searchTerm);
  //     }

  //     const filterClause = filters.join(' ');

  //     const dataQuery = `
  //     SELECT 
  //       credit_card.*,
  //       bank.id as bank_id,
  //       bank.bank_name as bank_name
  //     FROM credit_card
  //     INNER JOIN bank ON bank.id = credit_card.bank_id
  //     WHERE
  //       (
  //         credit_card.annual_fees_usd IS NULL
  //         OR credit_card.annual_fees_usd = ''
  //         OR credit_card.annual_fees_usd = '-'
  //         OR credit_card.annual_fees_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //       )
  //       AND (
  //         credit_card.credit_limit_offer IS NULL
  //         OR credit_card.credit_limit_offer = ''
  //         OR credit_card.credit_limit_offer = '-'
  //         OR credit_card.credit_limit_offer = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       AND (
  //         credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       ${filterClause}
  //     ORDER BY
  //       (
  //         CASE WHEN credit_card.annual_fees_usd IS NULL OR credit_card.annual_fees_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
  //         CASE WHEN credit_card.credit_limit_offer IS NULL OR credit_card.credit_limit_offer IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
  //         CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END
  //       ) ASC,
  //       CASE WHEN credit_card.annual_fees_usd IS NULL OR credit_card.annual_fees_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.annual_fees_usd IS NOT NULL AND credit_card.annual_fees_usd NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END ASC,
  //       CASE WHEN credit_card.credit_limit_offer IS NULL OR credit_card.credit_limit_offer IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.credit_limit_offer IS NOT NULL AND credit_card.credit_limit_offer NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
  //       CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NULL OR credit_card.daily_purchase_withdrawal_amount_usd IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
  //       CASE WHEN credit_card.daily_purchase_withdrawal_amount_usd IS NOT NULL AND credit_card.daily_purchase_withdrawal_amount_usd NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
  //       credit_card.created_at DESC
  //     LIMIT ? OFFSET ?
  //   `;

  //     const countQuery = `
  //     SELECT COUNT(*) as total
  //     FROM credit_card
  //     INNER JOIN bank ON bank.id = credit_card.bank_id
  //     WHERE
  //       (
  //         credit_card.annual_fees_usd IS NULL
  //         OR credit_card.annual_fees_usd = ''
  //         OR credit_card.annual_fees_usd = '-'
  //         OR credit_card.annual_fees_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.annual_fees_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
  //       )
  //       AND (
  //         credit_card.credit_limit_offer IS NULL
  //         OR credit_card.credit_limit_offer = ''
  //         OR credit_card.credit_limit_offer = '-'
  //         OR credit_card.credit_limit_offer = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.credit_limit_offer, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       AND (
  //         credit_card.daily_purchase_withdrawal_amount_usd IS NULL
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = ''
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = '-'
  //         OR credit_card.daily_purchase_withdrawal_amount_usd = 'N/A'
  //         OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.daily_purchase_withdrawal_amount_usd, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
  //       )
  //       ${filterClause}
  //   `;

  //     // Add pagination parameters
  //     queryParams.push(limit, skip);

  //     const [creditCards, countResult] = await Promise.all([
  //       this.creditCardRepo.manager.query(dataQuery, queryParams),
  //       this.creditCardRepo.manager.query(countQuery, countParams),
  //     ]);

  //     const totalCount = countResult[0]?.total || 0;
  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Credit cards fetched successfully',
  //       data: creditCards,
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
  //     console.error('Error in findAll credit cards:', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch credit cards', { cause: error });
  //   }
  // }

  async findAll(
    page: number,
    limit: number,
    language: string,
    maxAnnualFees: string,
    minCreditLimit: string,
    minDailyPurchaseWithdrawal: string,
    bankId?: string,
    search?: string,
  ): Promise<any> {
    try {
      const isKhmer = language?.toUpperCase() === 'KHR';

      if (page < 1) page = 1;
      if (limit < 1) limit = 10;
      if (limit > 100) limit = 100;

      const skip = (page - 1) * limit;

      const maxAnnualFeesNum = parseFloat(maxAnnualFees) || Number.MAX_SAFE_INTEGER;
      const minCreditLimitNum = parseFloat(minCreditLimit) || 0;
      const minDailyPurchaseWithdrawalNum = parseFloat(minDailyPurchaseWithdrawal) || 0;

      // Dynamic column names based on language
      const cardNameCol = isKhmer ? 'card_name_khr' : 'card_name';
      const cardCategoryCol = isKhmer ? 'card_category_khr' : 'card_category';
      const annualFeesCol = isKhmer ? 'annual_fees_usd_khr' : 'annual_fees_usd';
      const creditLimitCol = isKhmer ? 'credit_limit_offer_khr' : 'credit_limit_offer';
      const dailyPurchaseCol = isKhmer ? 'daily_purchase_withdrawal_amount_usd_khr' : 'daily_purchase_withdrawal_amount_usd';

      // Build dynamic filters
      const filters: string[] = [];
      const queryParams: any[] = [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum];
      const countParams: any[] = [maxAnnualFeesNum, minCreditLimitNum, minDailyPurchaseWithdrawalNum];

      // Add bank filter
      if (bankId && bankId.trim() !== '') {
        filters.push('AND bank.id = ?');
        queryParams.push(bankId);
        countParams.push(bankId);
      }

      // Add search filter for both card_name and card_category using OR condition
      if (search && search.trim() !== '') {
        const searchTerm = `%${search.trim()}%`;
        filters.push(`AND (credit_card.${cardNameCol} LIKE ? OR credit_card.${cardCategoryCol} LIKE ?)`);
        queryParams.push(searchTerm, searchTerm);
        countParams.push(searchTerm, searchTerm);
      }

      const filterClause = filters.join(' ');

      // Dynamic column selection based on language
      const selectColumns = isKhmer
        ? `
          credit_card.id,
          credit_card.card_category_khr as card_category,
          credit_card.card_type_khr as card_type,
          credit_card.card_name_khr as card_name,
          credit_card.annual_fees_usd_khr as annual_fees_usd,
          credit_card.currency_conversion_fees_khr as currency_conversion_fees,
          credit_card.interest_rate_cash_advance_monthly_khr as interest_rate_cash_advance_monthly,
          credit_card.interest_rate_purchase_monthly_khr as interest_rate_purchase_monthly,
          credit_card.interest_free_period_days_khr as interest_free_period_days,
          credit_card.late_payment_fees_khr as late_payment_fees,
          credit_card.minimum_monthly_repayment_khr as minimum_monthly_repayment,
          credit_card.credit_limit_offer_khr as credit_limit_offer,
          credit_card.daily_purchase_withdrawal_amount_usd_khr as daily_purchase_withdrawal_amount_usd,
          credit_card.purchase_withdraw_transaction_count_khr as purchase_withdraw_transaction_count,
          credit_card.card_validity_years_khr as card_validity_years,
          credit_card.remark_khr as remark,
          credit_card.commission,
          credit_card.created_at,
          credit_card.updated_at,
          credit_card.bank_id as credit_card_bank_id,
          bank.id as bank_id,
          bank.bank_name_khr as bank_name,
          bank.type_khr as bank_type
        `
        : `
          credit_card.id,
          credit_card.card_category,
          credit_card.card_type,
          credit_card.card_name,
          credit_card.annual_fees_usd,
          credit_card.currency_conversion_fees,
          credit_card.interest_rate_cash_advance_monthly,
          credit_card.interest_rate_purchase_monthly,
          credit_card.interest_free_period_days,
          credit_card.late_payment_fees,
          credit_card.minimum_monthly_repayment,
          credit_card.credit_limit_offer,
          credit_card.daily_purchase_withdrawal_amount_usd,
          credit_card.purchase_withdraw_transaction_count,
          credit_card.card_validity_years,
          credit_card.remark,
          credit_card.commission,
          credit_card.created_at,
          credit_card.updated_at,
          credit_card.bank_id,
          bank.id as bank_id,
          bank.bank_name as bank_name
        `;

      const dataQuery = `
      SELECT ${selectColumns}
      FROM credit_card
      INNER JOIN bank ON bank.id = credit_card.bank_id
      WHERE
        (
          credit_card.${annualFeesCol} IS NULL
          OR credit_card.${annualFeesCol} = ''
          OR credit_card.${annualFeesCol} = '-'
          OR credit_card.${annualFeesCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
        )
        AND (
          credit_card.${creditLimitCol} IS NULL
          OR credit_card.${creditLimitCol} = ''
          OR credit_card.${creditLimitCol} = '-'
          OR credit_card.${creditLimitCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${creditLimitCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
        AND (
          credit_card.${dailyPurchaseCol} IS NULL
          OR credit_card.${dailyPurchaseCol} = ''
          OR credit_card.${dailyPurchaseCol} = '-'
          OR credit_card.${dailyPurchaseCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
        ${filterClause}
      ORDER BY
        (
          CASE WHEN credit_card.${annualFeesCol} IS NULL OR credit_card.${annualFeesCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
          CASE WHEN credit_card.${creditLimitCol} IS NULL OR credit_card.${creditLimitCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END +
          CASE WHEN credit_card.${dailyPurchaseCol} IS NULL OR credit_card.${dailyPurchaseCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END
        ) ASC,
        CASE WHEN credit_card.${annualFeesCol} IS NULL OR credit_card.${annualFeesCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
        CASE WHEN credit_card.${annualFeesCol} IS NOT NULL AND credit_card.${annualFeesCol} NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END ASC,
        CASE WHEN credit_card.${creditLimitCol} IS NULL OR credit_card.${creditLimitCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
        CASE WHEN credit_card.${creditLimitCol} IS NOT NULL AND credit_card.${creditLimitCol} NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${creditLimitCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
        CASE WHEN credit_card.${dailyPurchaseCol} IS NULL OR credit_card.${dailyPurchaseCol} IN ('', '-', 'N/A') THEN 1 ELSE 0 END ASC,
        CASE WHEN credit_card.${dailyPurchaseCol} IS NOT NULL AND credit_card.${dailyPurchaseCol} NOT IN ('', '-', 'N/A') THEN CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) ELSE 0 END DESC,
        credit_card.created_at DESC
      LIMIT ? OFFSET ?
    `;

      const countQuery = `
      SELECT COUNT(*) as total
      FROM credit_card
      INNER JOIN bank ON bank.id = credit_card.bank_id
      WHERE
        (
          credit_card.${annualFeesCol} IS NULL
          OR credit_card.${annualFeesCol} = ''
          OR credit_card.${annualFeesCol} = '-'
          OR credit_card.${annualFeesCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${annualFeesCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ?
        )
        AND (
          credit_card.${creditLimitCol} IS NULL
          OR credit_card.${creditLimitCol} = ''
          OR credit_card.${creditLimitCol} = '-'
          OR credit_card.${creditLimitCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${creditLimitCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
        AND (
          credit_card.${dailyPurchaseCol} IS NULL
          OR credit_card.${dailyPurchaseCol} = ''
          OR credit_card.${dailyPurchaseCol} = '-'
          OR credit_card.${dailyPurchaseCol} = 'N/A'
          OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(credit_card.${dailyPurchaseCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) >= ?
        )
        ${filterClause}
    `;

      // Add pagination parameters
      queryParams.push(limit, skip);

      const [creditCards, countResult] = await Promise.all([
        this.creditCardRepo.manager.query(dataQuery, queryParams),
        this.creditCardRepo.manager.query(countQuery, countParams),
      ]);

      const totalCount = countResult[0]?.total || 0;
      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'Credit cards fetched successfully',
        data: creditCards,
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
      console.error('Error in findAll credit cards:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch credit cards', { cause: error });
    }
  }

  // async create(createCreditCardDto: CreateCreditCardDto) {
  //     try {
  //         const { bank_id, ...cardData } = createCreditCardDto;

  //         const creditCard = this.creditCardRepo.create({
  //             ...cardData,
  //             bank: { id: bank_id },
  //         });

  //          await this.creditCardRepo.save(creditCard);
  //          return {
  //           "message":"Credit card is successfully created"
  //          }
  //     } catch (error) {
  //         console.error('❌ Failed to create credit card:', error.message);
  //         throw new InternalServerErrorException(
  //             'An error occurred while creating the credit card',
  //             { cause: error }
  //         );
  //     }
  // }
  async create(createCreditCardDto: CreateCreditCardDto) {
    try {
      const {
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...cardData
      } = createCreditCardDto;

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

      const creditCard = this.creditCardRepo.create({
        ...cardData,
        commission: commissionData,
        bank: { id: bank_id },
      });

      await this.creditCardRepo.save(creditCard);
      return {
        message: "Credit card is successfully created"
      };
    } catch (error) {
      console.error('❌ Failed to create credit card:', error.message);
      throw new InternalServerErrorException(
        'An error occurred while creating the credit card',
        { cause: error }
      );
    }
  }



  async uploadCreditCardsFromExcel(): Promise<any> {
    try {
      const absolutePath = path.resolve('uploads/bankloy_loans.xlsx');
      const workbook = XLSX.readFile(absolutePath);

      const sheetName = 'Sheet7';
      console.log('Available sheets:', workbook.SheetNames);
      console.log('Using sheet:', sheetName);

      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) {
        throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
      }

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

      const missingBanks: string[] = [];
      const processedRecords: CreditCard[] = [];

      for (const item of jsonData) {
        const typedItem = item as any;

        const bankName = typedItem['Bank'];
        if (!bankName) {
          console.log('Missing bank name in row:', typedItem);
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
          missingBanks.push(bankName);
          console.log('Bank not found:', bankName);
          continue;
        }
        // console.log(typedItem['\r\nInterest rate for cash advance (Monthly)']?.toString())

        const creditCard = this.creditCardRepo.create({
          card_category: typedItem['Card Category']?.toString() || '',
          card_type: typedItem['Card Type']?.toString() || '',
          card_name: typedItem['Card Name']?.toString() || '',
          annual_fees_usd: typedItem['Annual Fees (USD)']?.toString() || '',
          currency_conversion_fees: typedItem['Currency Conversion Fees']?.toString() || '',
          interest_rate_cash_advance_monthly: typedItem['\r\nInterest rate for cash advance (Monthly)']?.toString() || '',
          interest_rate_purchase_monthly: typedItem['Interest rate for purchase (Monthly)']?.toString() || '',
          interest_free_period_days: typedItem['Interest-free period (Days)']?.toString() || '',
          late_payment_fees: typedItem['Late payment fees']?.toString() || '',
          minimum_monthly_repayment: typedItem['Minimum monthly repayment (MMR)']?.toString() || '',
          credit_limit_offer: typedItem['Credit limit Offer']?.toString() || '',
          daily_purchase_withdrawal_amount_usd: typedItem['Daily Purchase​ + Withdrawl Amount (USD)']?.toString() || '',
          purchase_withdraw_transaction_count: typedItem['Purchase/Withdraw Transcation (Count)']?.toString() || '',
          card_validity_years: typedItem['Card Validty (Years)']?.toString() || '',
          remark: typedItem['Remark']?.toString() || '',
          bank: { id: bank.id },
        });

        processedRecords.push(creditCard);
      }

      if (processedRecords.length > 0) {
        await this.creditCardRepo.save(processedRecords);
      }

      console.log('Sample record:', jsonData[0]);
      console.log('Missing banks:', missingBanks);
      console.log('Processed records:', processedRecords.length);

      return {
        message: 'Credit card info upload successful',
        processedCount: processedRecords.length,
        missingBanks,
        totalRecords: jsonData.length,
      };
    } catch (error) {
      console.error('Upload error:', error);
      throw new InternalServerErrorException('Failed to upload credit card info', { cause: error });
    }
  }
  // async findOne(id: string): Promise<CreditCard> {
  //   try {
  //     const creditCard = await this.creditCardRepo.findOne({
  //       where: { id },
  //       relations: ['bank'],
  //     });

  //     if (!creditCard) {
  //       throw new HttpException('Credit card not found', 404);
  //     }

  //     return creditCard;
  //   } catch (error) {
  //     console.error('Error finding credit card:', error);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch credit card', { cause: error });
  //   }
  // }

  async findOne(id: string, language: string = "ENG"): Promise<CreditCard> {
    try {
      // Escape ID for SQL injection prevention
      const escapedId = id.replace(/'/g, "''");

      const query = `
            SELECT 
                credit_card.id,
                credit_card.card_category_khr,
                credit_card.card_type_khr,
                credit_card.card_name_khr,
                credit_card.annual_fees_usd_khr,
                credit_card.currency_conversion_fees_khr,
                credit_card.interest_rate_cash_advance_monthly_khr,
                credit_card.interest_rate_purchase_monthly_khr,
                credit_card.interest_free_period_days_khr,
                credit_card.late_payment_fees_khr,
                credit_card.minimum_monthly_repayment_khr,
                credit_card.credit_limit_offer_khr,
                credit_card.daily_purchase_withdrawal_amount_usd_khr,
                credit_card.purchase_withdraw_transaction_count_khr,
                credit_card.card_validity_years_khr,
                credit_card.remark_khr,
                credit_card.card_category,
                credit_card.card_type,
                credit_card.card_name,
                credit_card.annual_fees_usd,
                credit_card.currency_conversion_fees,
                credit_card.interest_rate_cash_advance_monthly,
                credit_card.interest_rate_purchase_monthly,
                credit_card.interest_free_period_days,
                credit_card.late_payment_fees,
                credit_card.minimum_monthly_repayment,
                credit_card.credit_limit_offer,
                credit_card.daily_purchase_withdrawal_amount_usd,
                credit_card.purchase_withdraw_transaction_count,
                credit_card.card_validity_years,
                credit_card.remark,
                credit_card.commission,
                credit_card.created_at,
                credit_card.updated_at,
                credit_card.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.bank_name_khr as bank_name_khr,
                bank.type as bank_type,
                bank.type_khr as bank_type_khr
            FROM credit_card 
            INNER JOIN bank ON bank.id = credit_card.bank_id
            WHERE credit_card.id = '${escapedId}'
            LIMIT 1
        `;

      const result = await this.creditCardRepo.manager.query(query);

      if (!result || result.length === 0) {
        throw new HttpException('Credit card not found', 404);
      }

      return result[0];
    } catch (error) {
      console.error('Error finding credit card:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch credit card', { cause: error });
    }
  }


  //   async update(
  //   id: number,
  //   updateCreditCardDto: Partial<CreditCard> & { bank_id?: number }
  // ){
  //   try {
  //     // Ensure the credit card exists
  //     const existing = await this.creditCardRepo.findOne({ where: { id } });
  //     if (!existing) {
  //       throw new HttpException('Credit card not found', 404);
  //     }

  //     // Destructure bank_id from DTO and prepare update data
  //     const { bank_id, ...cardData } = updateCreditCardDto as any;

  //     // Build update payload
  //     const updatePayload: any = { ...cardData };
  //     if (bank_id !== undefined) {
  //       updatePayload.bank = { id: bank_id };
  //     }

  //     // Perform update
  //     await this.creditCardRepo.update(id, updatePayload);

  //     // Return the updated entity with relations
  //     const card = await this.creditCardRepo.findOne({
  //       where: { id },
  //       relations: ['bank'],
  //     });
  //     return {
  //       "message":"Credit card Udpated successfully",
  //       "data":card
  //     }
  //   } catch (error) {
  //     console.error('❌ Error updating credit card:', error.message);
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException(
  //       'Failed to update credit card',
  //       { cause: error }
  //     );
  //   }
  // }
  async update(
    id: string,
    updateCreditCardDto: Partial<CreateCreditCardDto> & { bank_id?: string }
  ) {
    try {
      // Ensure the credit card exists
      const existing = await this.creditCardRepo.findOne({ where: { id } });
      if (!existing) {
        throw new HttpException('Credit card not found', 404);
      }

      // Destructure commission and bank_id from DTO
      const {
        bank_id,
        commission,
        commission_type,
        commission_part_time,
        commission_type_part_time,
        ...cardData
      } = updateCreditCardDto as any;

      // Build update payload
      const updatePayload: any = { ...cardData };

      // Handle bank relation
      if (bank_id !== undefined) {
        updatePayload.bank = { id: bank_id };
      }

      // Handle commission object update (merge with existing)
      if (commission !== undefined || commission_type !== undefined ||
        commission_part_time !== undefined || commission_type_part_time !== undefined) {

        updatePayload.commission = {
          commission: commission ?? existing.commission?.commission,
          commission_type: commission_type ?? existing.commission?.commission_type,
          commission_part_time: commission_part_time ?? existing.commission?.commission_part_time,
          commission_type_part_time: commission_type_part_time ?? existing.commission?.commission_type_part_time,
        };
      }

      // Perform update
      await this.creditCardRepo.update(id, updatePayload);

      // Return the updated entity with relations
      const card = await this.creditCardRepo.findOne({
        where: { id },
        relations: ['bank'],
      });

      return {
        message: "Credit card updated successfully",
        data: card
      };
    } catch (error) {
      console.error('❌ Error updating credit card:', error.message);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to update credit card',
        { cause: error }
      );
    }
  }

  async delete(id: string): Promise<{ message: string }> {
    try {
      // Check if credit card exists
      const creditCard = await this.creditCardRepo.findOne({
        where: { id },
        relations: ['leads'], // Include leads relation to check for dependencies
      });

      if (!creditCard) {
        throw new HttpException('Credit card not found', 404);
      }

      // Check if there are any leads associated with this credit card
      if (creditCard.leads && creditCard.leads.length > 0) {
        throw new HttpException(
          'Cannot delete credit card as it has associated leads. Please remove associated leads first.',
          400
        );
      }

      // Delete the credit card
      await this.creditCardRepo.delete(id);

      return {
        message: 'Credit card deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting credit card:', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete credit card', { cause: error });
    }
  }
}
