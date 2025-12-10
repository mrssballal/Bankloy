import { BadRequestException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { Raw, Repository, SelectQueryBuilder } from 'typeorm';
import { BusinessAccountInfo } from './entity/business-account.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as XLSX from 'xlsx';
import * as path from 'path';
import { CreateBusinessAccountDto } from './dto/create-business-account.dto';
import { UpdateBusinessAccountDto } from './dto/update-business-account.dto';


@Injectable()
export class BusinessAccountService {
    constructor(
        @InjectRepository(BusinessAccountInfo)
        private readonly accountInfoRepo: Repository<BusinessAccountInfo>,

        @InjectRepository(Bank)
        private readonly bankRepo: Repository<Bank>
    ) { }


    // async uploadPersonalBankAccountInfo(): Promise<any> {
    //     try {
    //         console.log("Starting bank account info upload");

    //         const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
    //         const workbook = XLSX.readFile(absolutePath);

    //         const sheetName = "Sheet5";
    //         console.log("Available sheets:", workbook.SheetNames);
    //         console.log("Using sheet:", sheetName);

    //         const worksheet = workbook.Sheets[sheetName];
    //         if (!worksheet) {
    //             throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
    //         }

    //         const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

    //         let missingBanks = [];
    //         let processedRecords = [];

    //         // Variables to store the last non-empty requirements
    //         let lastRequirementsForLocal = "";
    //         let lastRequirementsForForeigners = "";
    //         let currentBankName = "";

    //         for (const item of jsonData) {
    //             const typedItem = item as any;

    //             const bankName = typedItem["Top 20 Banks in Cambodia"];
    //             if (!bankName) {
    //                 console.log("Missing bank name in row:", typedItem);
    //                 continue;
    //             }

    //             const bank = await this.bankRepo.findOne({
    //                 where: {
    //                     bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
    //                         name: bankName.toString().trim()
    //                     })
    //                 }
    //             });

    //             if (!bank) {
    //                 missingBanks.push(bankName as never);
    //                 console.log("Bank not found:", bankName);
    //                 continue;
    //             }

    //             if (currentBankName !== bankName) {
    //                 currentBankName = bankName;
    //                 lastRequirementsForLocal = "";
    //                 lastRequirementsForForeigners = "";
    //             }

    //             let requirementsForLocal =
    //                 typedItem["Requirements For locals"]?.toString()?.trim() ||
    //                 typedItem["Requirements for locals"]?.toString()?.trim() ||
    //                 "";

    //             let requirementsForForeigners =
    //                 typedItem["Requirements For foreigners"]?.toString()?.trim() ||
    //                 typedItem["Requirements for foreigners"]?.toString()?.trim() ||
    //                 "";

    //             if (requirementsForLocal && requirementsForLocal !== "") {
    //                 lastRequirementsForLocal = requirementsForLocal;
    //             }

    //             if (requirementsForForeigners && requirementsForForeigners !== "") {
    //                 lastRequirementsForForeigners = requirementsForForeigners;
    //             }

    //             const finalRequirementsForLocal = requirementsForLocal || lastRequirementsForLocal;
    //             const finalRequirementsForForeigners = requirementsForForeigners || lastRequirementsForForeigners;
    //             console.log(`Daily Balance for ${bankName}:`, "Type:", typedItem[" Daily Balance "]);
    //             const bankAccountInfo = this.accountInfoRepo.create({
    //                 account_category: "Personal",
    //                 account_type: typedItem["Account Type"]?.toString() || "",
    //                 currency_type: typedItem["Currency"]?.toString() || "",
    //                 daily_balance: typedItem[" Daily Balance "]?.toString() || "",
    //                 interest_rate_per_annum: typedItem["Interest rate(p.a.)1 in USD"]?.toString().split("%")[0] || "",
    //                 initial_opening_balance: typedItem["Initial opening balance"]?.toString() || "",
    //                 minimum_balance: typedItem["Mini Balance"]?.toString() || "",
    //                 requirements_for_account_openings_for_local: finalRequirementsForLocal,
    //                 requirements_for_account_openings_for_foreigners: finalRequirementsForForeigners,
    //                 bank: { id: bank.id }
    //             });

    //             processedRecords.push(bankAccountInfo as never);
    //         }

    //         if (processedRecords.length > 0) {
    //             await this.accountInfoRepo.save(processedRecords);
    //         }

    //         console.log("Sample record:", jsonData[0]);
    //         console.log("Missing banks:", missingBanks);
    //         console.log("Processed records:", processedRecords.length);

    //         return {
    //             message: "Bank account info upload successful",
    //             processedCount: processedRecords.length,
    //             missingBanks: missingBanks,
    //             totalRecords: jsonData.length
    //         };

    //     } catch (error) {
    //         console.error("Upload error:", error);
    //         throw new InternalServerErrorException('Failed to upload bank account info', {
    //             cause: error,
    //         });
    //     }
    // }
    async uploadPersonalBankAccountInfo(): Promise<any> {
        try {
            console.log("Starting bank account info upload");

            const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
            const workbook = XLSX.readFile(absolutePath);

            const sheetName = "Sheet5";
            console.log("Available sheets:", workbook.SheetNames);
            console.log("Using sheet:", sheetName);

            const worksheet = workbook.Sheets[sheetName];
            if (!worksheet) {
                throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
            }

            const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

            let missingBanks = [];
            let processedRecords = [];

            // Variables to store the last non-empty requirements
            let lastRequirements = "";
            let lastBenefits = "";
            let currentBankName = "";

            for (const item of jsonData) {
                const typedItem = item as any;

                const bankName = typedItem["Top 20 Banks in Cambodia"];
                if (!bankName) {
                    console.log("Missing bank name in row:", typedItem);
                    continue;
                }

                const bank = await this.bankRepo.findOne({
                    where: {
                        bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
                            name: bankName.toString().trim()
                        })
                    }
                });

                if (!bank) {
                    missingBanks.push(bankName as never);
                    console.log("Bank not found:", bankName);
                    continue;
                }

                // Reset variables when switching to a new bank
                if (currentBankName !== bankName) {
                    currentBankName = bankName;
                    lastRequirements = "";
                    lastBenefits = "";
                }

                // Handle requirements (combined for locals/foreigners)
                let requirements = typedItem["Requirements For locals/ Foreigners"]?.toString()?.trim() || "";
                if (requirements && requirements !== "") {
                    lastRequirements = requirements;
                }

                // Handle benefits
                let benefits = typedItem["Benefits"]?.toString()?.trim() || "";
                if (benefits && benefits !== "") {
                    lastBenefits = benefits;
                }

                const finalRequirements = requirements || lastRequirements;
                const finalBenefits = benefits || lastBenefits;

                console.log(`Processing account for ${bankName}:`, "Type:", typedItem["Type"]);

                const bankAccountInfo = this.accountInfoRepo.create({
                    account_category: "Personal",
                    account_type: typedItem["Account Type"]?.toString() || "",
                    account_sub_type: typedItem["Account Sub Type"]?.toString() || "",
                    currency_type: typedItem["Currency"]?.toString() || "",
                    interest_rate_per_annum: typedItem["Interest rate(p.a.)1 in USD"]?.toString().split("%")[0] || "",
                    initial_opening_balance: typedItem["Initial opening balance"]?.toString() || "",
                    minimum_balance: typedItem["Ongoing Balance"]?.toString() || "",
                    benefits: finalBenefits,
                    requirements_for_account_openings: finalRequirements,
                    bank: { id: bank.id }
                });

                processedRecords.push(bankAccountInfo as never);
            }

            if (processedRecords.length > 0) {
                await this.accountInfoRepo.save(processedRecords);
            }

            console.log("Sample record:", jsonData[0]);
            console.log("Missing banks:", missingBanks);
            console.log("Processed records:", processedRecords.length);

            return {
                message: "Bank account info upload successful",
                processedCount: processedRecords.length,
                missingBanks: missingBanks,
                totalRecords: jsonData.length
            };

        } catch (error) {
            console.error("Upload error:", error);
            throw new InternalServerErrorException('Failed to upload bank account info', {
                cause: error,
            });
        }
    }


    // async uploadBusinessBankAccountInfo(): Promise<any> {
    //     try {
    //         console.log("Starting business bank account info upload");

    //         const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
    //         const workbook = XLSX.readFile(absolutePath);

    //         const sheetName = "Sheet4";
    //         console.log("Available sheets:", workbook.SheetNames);
    //         console.log("Using sheet:", sheetName);

    //         const worksheet = workbook.Sheets[sheetName];
    //         if (!worksheet) {
    //             throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
    //         }

    //         const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

    //         let missingBanks = [];
    //         let processedRecords = [];

    //         // Variable to store the last non-empty requirements (business has single requirements)
    //         let lastRequirements = "";
    //         let currentBankName = "";

    //         for (const item of jsonData) {
    //             const typedItem = item as any;

    //             const bankName = typedItem["Top 20 Banks in Cambodia"];
    //             if (!bankName) {
    //                 console.log("Missing bank name in row:", typedItem);
    //                 continue;
    //             }

    //             const bank = await this.bankRepo.findOne({
    //                 where: {
    //                     bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
    //                         name: bankName.toString().trim()
    //                     })
    //                 }
    //             });

    //             if (!bank) {
    //                 missingBanks.push(bankName as never);
    //                 console.log("Bank not found:", bankName);
    //                 continue;
    //             }

    //             // Check if this is a new bank (requirements might change between banks)
    //             if (currentBankName !== bankName) {
    //                 currentBankName = bankName;
    //                 lastRequirements = ""; // Reset requirements when we encounter a new bank
    //             }

    //             // Get requirements from current row (business accounts have single requirements column)
    //             let requirements =
    //                 typedItem["Requirements for Account Openings"]?.toString()?.trim() ||
    //                 typedItem["Requirements For Account Openings"]?.toString()?.trim() ||
    //                 "";

    //             // If current row has non-empty requirements, update the "last" requirements
    //             if (requirements && requirements !== "") {
    //                 lastRequirements = requirements;
    //             }

    //             // Use current row's requirements if available, otherwise use last non-empty requirements
    //             const finalRequirements = requirements || lastRequirements;

    //             // Create business bank account info record
    //             const businessBankAccountInfo = this.accountInfoRepo.create({
    //                 account_category: "Business",
    //                 account_type: typedItem["Account Type"]?.toString() || "",
    //                 currency_type: typedItem["Currency"]?.toString() || "",
    //                 daily_balance: typedItem[" Daily Balance "]?.toString() || "",
    //                 interest_rate_per_annum: typedItem["Interest rate(p.a.)1 in USD"]?.toString().split("%")[0] || "",
    //                 initial_opening_balance: typedItem["Initial opening balance"]?.toString() || "",
    //                 minimum_balance: typedItem["Mini Balance"]?.toString() || "",
    //                 requirements_for_account_openings: finalRequirements,
    //                 bank: { id: bank.id }
    //             });

    //             processedRecords.push(businessBankAccountInfo as never);
    //         }

    //         if (processedRecords.length > 0) {
    //             await this.accountInfoRepo.save(processedRecords);
    //         }

    //         console.log("Sample record:", jsonData[0]);
    //         console.log("Missing banks:", missingBanks);
    //         console.log("Processed records:", processedRecords.length);

    //         return {
    //             message: "Business bank account info upload successful",
    //             processedCount: processedRecords.length,
    //             missingBanks: missingBanks,
    //             totalRecords: jsonData.length
    //         };

    //     } catch (error) {
    //         console.error("Upload error:", error);
    //         throw new InternalServerErrorException('Failed to upload business bank account info', {
    //             cause: error,
    //         });
    //     }
    // }

    async uploadBusinessBankAccountInfo(): Promise<any> {
        try {
            console.log("Starting business bank account info upload");

            const absolutePath = path.resolve("uploads/bankloy_loans.xlsx");
            const workbook = XLSX.readFile(absolutePath);

            const sheetName = "Sheet4";
            console.log("Available sheets:", workbook.SheetNames);
            console.log("Using sheet:", sheetName);

            const worksheet = workbook.Sheets[sheetName];
            if (!worksheet) {
                throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
            }

            const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

            let missingBanks = [];
            let processedRecords = [];

            // Variables to store the last non-empty requirements and benefits
            let lastRequirements = "";
            let lastBenefits = "";
            let currentBankName = "";

            for (const item of jsonData) {
                const typedItem = item as any;

                const bankName = typedItem["Top 20 Banks in Cambodia"];
                if (!bankName) {
                    console.log("Missing bank name in row:", typedItem);
                    continue;
                }

                const bank = await this.bankRepo.findOne({
                    where: {
                        bank_name: Raw((alias) => `LOWER(${alias}) = LOWER(:name)`, {
                            name: bankName.toString().trim()
                        })
                    }
                });

                if (!bank) {
                    missingBanks.push(bankName as never);
                    console.log("Bank not found:", bankName);
                    continue;
                }

                // Check if this is a new bank (requirements and benefits might change between banks)
                if (currentBankName !== bankName) {
                    currentBankName = bankName;
                    lastRequirements = ""; // Reset requirements when we encounter a new bank
                    lastBenefits = ""; // Reset benefits when we encounter a new bank
                }

                // Get requirements from current row
                let requirements = typedItem["Requirements for Account Openings"]?.toString()?.trim() || "";

                // Get benefits from current row
                let benefits = typedItem["Benefit"]?.toString()?.trim() || "";

                // If current row has non-empty requirements, update the "last" requirements
                if (requirements && requirements !== "") {
                    lastRequirements = requirements;
                }

                // If current row has non-empty benefits, update the "last" benefits
                if (benefits && benefits !== "") {
                    lastBenefits = benefits;
                }

                // Use current row's data if available, otherwise use last non-empty data
                const finalRequirements = requirements || lastRequirements;
                const finalBenefits = benefits || lastBenefits;

                // Create business bank account info record
                const businessBankAccountInfo = this.accountInfoRepo.create({
                    account_category: "Business",
                    account_type: typedItem["Account Type"]?.toString() || "",
                    account_sub_type: typedItem["Account Sub Type"]?.toString() || "",
                    currency_type: typedItem["Currency"]?.toString() || "",
                    interest_rate_per_annum: typedItem["Interest rate(p.a.)1 in USD"]?.toString().split("%")[0] || "",
                    initial_opening_balance: typedItem["Initial opening balance"]?.toString() || "",
                    minimum_balance: typedItem["Minimum ongoing Balance"]?.toString() || "",
                    benefits: finalBenefits,
                    requirements_for_account_openings: finalRequirements,
                    bank: { id: bank.id }
                });

                processedRecords.push(businessBankAccountInfo as never);
            }

            if (processedRecords.length > 0) {
                await this.accountInfoRepo.save(processedRecords);
            }

            // console.log("Sample record:", jsonData[0]);
            // console.log("Missing banks:", missingBanks);
            // console.log("Processed records:", processedRecords.length);

            return {
                message: "Business bank account info upload successful",
                processedCount: processedRecords.length,
                missingBanks: missingBanks,
                totalRecords: jsonData.length
            };

        } catch (error) {
            console.error("Upload error:", error);
            throw new InternalServerErrorException('Failed to upload business bank account info', {
                cause: error,
            });
        }
    }

    // async findAll(page: number, limit: number, isPersonal: boolean = true, account_type: string, initial_opening_balance: string, interest_rate_per_annum: string, minimum_balance: string, currency_type: string, language: string): Promise<any> {
    //     try {
    //         if (page < 1) page = 1;
    //         if (limit < 1) limit = 10;
    //         if (limit > 100) limit = 100;

    //         const skip = (page - 1) * limit;
    //         let account_category: string;
    //         if (isPersonal) {
    //             account_category = "Personal";
    //         } else {
    //             account_category = "Business";
    //         }

    //         // Convert string parameters to numbers for comparison
    //         const initialBalanceNum = parseFloat(initial_opening_balance) || 0;
    //         const minimumBalanceNum = parseFloat(minimum_balance) || 0;
    //         const interestRateNum = parseFloat(interest_rate_per_annum) || 0;

    //         // Escape strings for SQL injection prevention
    //         const escapedAccountCategory = account_category.replace(/'/g, "''");
    //         const escapedAccountType = account_type.replace(/'/g, "''");
    //         const escapedCurrencyType = currency_type.replace(/'/g, "''");

    //         const dataQuery = `
    //         SELECT 
    //             business_account_info.*,
    //             bank.id as bank_id,
    //             bank.bank_name as bank_name,
    //             bank.type as bank_type
    //         FROM business_account_info 
    //         INNER JOIN bank ON bank.id = business_account_info.bank_id
    //         WHERE business_account_info.account_category = '${escapedAccountCategory}'
    //         AND business_account_info.account_type = '${escapedAccountType}'
    //         AND business_account_info.currency_type = '${escapedCurrencyType}'
    //         AND (
    //             business_account_info.initial_opening_balance IS NULL 
    //             OR business_account_info.initial_opening_balance = '' 
    //             OR business_account_info.initial_opening_balance = '-' 
    //             OR business_account_info.initial_opening_balance = 'N/A'
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.initial_opening_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${initialBalanceNum}
    //         )
    //         AND (
    //             business_account_info.minimum_balance IS NULL 
    //             OR business_account_info.minimum_balance = '' 
    //             OR business_account_info.minimum_balance = '-' 
    //             OR business_account_info.minimum_balance = 'N/A'
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.minimum_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${minimumBalanceNum}
    //         )
    //         AND (
    //             business_account_info.interest_rate_per_annum IS NULL 
    //             OR business_account_info.interest_rate_per_annum = '' 
    //             OR business_account_info.interest_rate_per_annum = '-' 
    //             OR business_account_info.interest_rate_per_annum = 'N/A'
    //             OR TRIM(business_account_info.interest_rate_per_annum) = ''
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.interest_rate_per_annum, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4)) >= ${interestRateNum}
    //         )
    //         ORDER BY
    //             CASE 
    //                 WHEN business_account_info.interest_rate_per_annum IS NULL 
    //                      OR business_account_info.interest_rate_per_annum IN ('', '-', 'N/A')
    //                      OR TRIM(business_account_info.interest_rate_per_annum) = ''
    //                 THEN 0
    //                 ELSE 1
    //             END DESC,
    //             CASE 
    //                 WHEN business_account_info.interest_rate_per_annum IS NULL 
    //                      OR business_account_info.interest_rate_per_annum IN ('', '-', 'N/A')
    //                      OR TRIM(business_account_info.interest_rate_per_annum) = ''
    //                 THEN 0
    //                 ELSE CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.interest_rate_per_annum, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4))
    //             END DESC,
    //             business_account_info.created_at DESC
    //         LIMIT ${skip}, ${limit}
    //     `;

    //         const countQuery = `
    //         SELECT COUNT(*) as total
    //         FROM business_account_info 
    //         INNER JOIN bank ON bank.id = business_account_info.bank_id
    //         WHERE business_account_info.account_category = '${escapedAccountCategory}'
    //         AND business_account_info.account_type = '${escapedAccountType}'
    //         AND business_account_info.currency_type = '${escapedCurrencyType}'
    //         AND (
    //             business_account_info.initial_opening_balance IS NULL 
    //             OR business_account_info.initial_opening_balance = '' 
    //             OR business_account_info.initial_opening_balance = '-' 
    //             OR business_account_info.initial_opening_balance = 'N/A'
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.initial_opening_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${initialBalanceNum}
    //         )
    //         AND (
    //             business_account_info.minimum_balance IS NULL 
    //             OR business_account_info.minimum_balance = '' 
    //             OR business_account_info.minimum_balance = '-' 
    //             OR business_account_info.minimum_balance = 'N/A'
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.minimum_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${minimumBalanceNum}
    //         )
    //         AND (
    //             business_account_info.interest_rate_per_annum IS NULL 
    //             OR business_account_info.interest_rate_per_annum = '' 
    //             OR business_account_info.interest_rate_per_annum = '-' 
    //             OR business_account_info.interest_rate_per_annum = 'N/A'
    //             OR TRIM(business_account_info.interest_rate_per_annum) = ''
    //             OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.interest_rate_per_annum, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4)) >= ${interestRateNum}
    //         )
    //     `;

    //         const [businessAccountInfos, totalCountResult] = await Promise.all([
    //             this.accountInfoRepo.manager.query(dataQuery),
    //             this.accountInfoRepo.manager.query(countQuery)
    //         ]);
    //         console.log("totalCount: ", totalCountResult);

    //         const totalCount = totalCountResult[0]?.total || 0;
    //         const totalPages = Math.ceil(totalCount / limit);
    //         const hasNextPage = page < totalPages;
    //         const hasPreviousPage = page > 1;

    //         return {
    //             message: 'Business account info fetched successfully',
    //             data: businessAccountInfos,
    //             pagination: {
    //                 currentPage: page,
    //                 limit: limit,
    //                 totalRecords: totalCount,
    //                 totalPages: totalPages,
    //                 hasNextPage: hasNextPage,
    //                 hasPreviousPage: hasPreviousPage,
    //             },
    //         };
    //     } catch (error) {
    //         console.log("Error in findall business accounts", error);
    //         if (error instanceof HttpException) {
    //             throw error;
    //         }
    //         throw new InternalServerErrorException('Failed to fetch business account info', {
    //             cause: error
    //         });
    //     }
    // }

    async findAll(
        page: number,
        limit: number,
        isPersonal: boolean = true,
        account_type: string,
        initial_opening_balance: string,
        interest_rate_per_annum: string,
        minimum_balance: string,
        currency_type: string,
        language: string
    ): Promise<any> {
        try {
            const isKhmer = language?.toUpperCase() === 'KHR';

            if (page < 1) page = 1;
            if (limit < 1) limit = 10;
            if (limit > 100) limit = 100;

            const skip = (page - 1) * limit;
            let account_category: string;
            if (isPersonal) {
                account_category = "Personal";
            } else {
                account_category = "Business";
            }

            // Convert string parameters to numbers for comparison
            const initialBalanceNum = parseFloat(initial_opening_balance) || 0;
            const minimumBalanceNum = parseFloat(minimum_balance) || 0;
            const interestRateNum = parseFloat(interest_rate_per_annum) || 0;

            // Escape strings for SQL injection prevention
            const escapedAccountCategory = account_category.replace(/'/g, "''");
            const escapedAccountType = account_type.replace(/'/g, "''");
            const escapedCurrencyType = currency_type.replace(/'/g, "''");

            // Dynamic column names based on language
            const accountCategoryCol = isKhmer ? 'account_category_khr' : 'account_category';
            const accountTypeCol = isKhmer ? 'account_type_khr' : 'account_type';
            const currencyTypeCol = isKhmer ? 'currency_type_khr' : 'currency_type';
            const initialBalanceCol = isKhmer ? 'initial_opening_balance_khr' : 'initial_opening_balance';
            const minimumBalanceCol = isKhmer ? 'minimum_balance_khr' : 'minimum_balance';
            const interestRateCol = isKhmer ? 'interest_rate_per_annum_khr' : 'interest_rate_per_annum';

            // Dynamic column selection based on language
            const selectColumns = isKhmer
                ? `
                business_account_info.id,
                business_account_info.account_category_khr as account_category,
                business_account_info.account_type_khr as account_type,
                business_account_info.account_sub_type_khr as account_sub_type,
                business_account_info.currency_type_khr as currency_type,
                business_account_info.interest_rate_per_annum_khr as interest_rate_per_annum,
                business_account_info.initial_opening_balance_khr as initial_opening_balance,
                business_account_info.minimum_balance_khr as minimum_balance,
                business_account_info.benefits_khr as benefits,
                business_account_info.requirements_for_account_openings_khr as requirements_for_account_openings,
                business_account_info.commission,
                business_account_info.created_at,
                business_account_info.updated_at,
                business_account_info.bank_id as business_bank_id,
                bank.id as bank_id,
                bank.bank_name_khr as bank_name,
                bank.type_khr as bank_type
            `
                : `
                business_account_info.id,
                business_account_info.account_category,
                business_account_info.account_type,
                business_account_info.account_sub_type,
                business_account_info.currency_type,
                business_account_info.interest_rate_per_annum,
                business_account_info.initial_opening_balance,
                business_account_info.minimum_balance,
                business_account_info.benefits,
                business_account_info.requirements_for_account_openings,
                business_account_info.commission,
                business_account_info.created_at,
                business_account_info.updated_at,
                business_account_info.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.type as bank_type
            `;

            const dataQuery = `
            SELECT ${selectColumns}
            FROM business_account_info 
            INNER JOIN bank ON bank.id = business_account_info.bank_id
            WHERE business_account_info.${accountCategoryCol} = '${escapedAccountCategory}'
            AND business_account_info.${accountTypeCol} = '${escapedAccountType}'
            AND business_account_info.${currencyTypeCol} = '${escapedCurrencyType}'
            AND (
                business_account_info.${initialBalanceCol} IS NULL 
                OR business_account_info.${initialBalanceCol} = '' 
                OR business_account_info.${initialBalanceCol} = '-' 
                OR business_account_info.${initialBalanceCol} = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${initialBalanceCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${initialBalanceNum}
            )
            AND (
                business_account_info.${minimumBalanceCol} IS NULL 
                OR business_account_info.${minimumBalanceCol} = '' 
                OR business_account_info.${minimumBalanceCol} = '-' 
                OR business_account_info.${minimumBalanceCol} = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${minimumBalanceCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${minimumBalanceNum}
            )
            AND (
                business_account_info.${interestRateCol} IS NULL 
                OR business_account_info.${interestRateCol} = '' 
                OR business_account_info.${interestRateCol} = '-' 
                OR business_account_info.${interestRateCol} = 'N/A'
                OR TRIM(business_account_info.${interestRateCol}) = ''
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${interestRateCol}, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4)) >= ${interestRateNum}
            )
            ORDER BY
                CASE 
                    WHEN business_account_info.${interestRateCol} IS NULL 
                         OR business_account_info.${interestRateCol} IN ('', '-', 'N/A')
                         OR TRIM(business_account_info.${interestRateCol}) = ''
                    THEN 0
                    ELSE 1
                END DESC,
                CASE 
                    WHEN business_account_info.${interestRateCol} IS NULL 
                         OR business_account_info.${interestRateCol} IN ('', '-', 'N/A')
                         OR TRIM(business_account_info.${interestRateCol}) = ''
                    THEN 0
                    ELSE CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${interestRateCol}, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4))
                END DESC,
                business_account_info.created_at DESC
            LIMIT ${skip}, ${limit}
        `;

            const countQuery = `
            SELECT COUNT(*) as total
            FROM business_account_info 
            INNER JOIN bank ON bank.id = business_account_info.bank_id
            WHERE business_account_info.${accountCategoryCol} = '${escapedAccountCategory}'
            AND business_account_info.${accountTypeCol} = '${escapedAccountType}'
            AND business_account_info.${currencyTypeCol} = '${escapedCurrencyType}'
            AND (
                business_account_info.${initialBalanceCol} IS NULL 
                OR business_account_info.${initialBalanceCol} = '' 
                OR business_account_info.${initialBalanceCol} = '-' 
                OR business_account_info.${initialBalanceCol} = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${initialBalanceCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${initialBalanceNum}
            )
            AND (
                business_account_info.${minimumBalanceCol} IS NULL 
                OR business_account_info.${minimumBalanceCol} = '' 
                OR business_account_info.${minimumBalanceCol} = '-' 
                OR business_account_info.${minimumBalanceCol} = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${minimumBalanceCol}, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${minimumBalanceNum}
            )
            AND (
                business_account_info.${interestRateCol} IS NULL 
                OR business_account_info.${interestRateCol} = '' 
                OR business_account_info.${interestRateCol} = '-' 
                OR business_account_info.${interestRateCol} = 'N/A'
                OR TRIM(business_account_info.${interestRateCol}) = ''
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.${interestRateCol}, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4)) >= ${interestRateNum}
            )
        `;

            const [businessAccountInfos, totalCountResult] = await Promise.all([
                this.accountInfoRepo.manager.query(dataQuery),
                this.accountInfoRepo.manager.query(countQuery)
            ]);
            console.log("totalCount: ", totalCountResult);

            const totalCount = totalCountResult[0]?.total || 0;
            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;

            return {
                message: 'Business account info fetched successfully',
                data: businessAccountInfos,
                pagination: {
                    currentPage: page,
                    limit: limit,
                    totalRecords: totalCount,
                    totalPages: totalPages,
                    hasNextPage: hasNextPage,
                    hasPreviousPage: hasPreviousPage,
                },
            };
        } catch (error) {
            console.log("Error in findall business accounts", error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch business account info', {
                cause: error
            });
        }
    }

    async findAllForAdmin(
        page: number = 1,
        limit: number = 10,
        language: string,
        isPersonal?: boolean,
        account_type?: string,
        initial_opening_balance?: string,
        interest_rate_per_annum?: string,
        minimum_balance?: string,
        currency_type?: string,
        bank_id?: string
    ): Promise<any> {
        try {
            const isKhmer = language?.toUpperCase() === 'KHR';
            if (page < 1) page = 1;
            if (limit < 1) limit = 10;
            if (limit > 100) limit = 100;

            const skip = (page - 1) * limit;

            // Build WHERE conditions dynamically
            const whereConditions: string[] = [];

            // Account category filter (optional)
            if (isPersonal !== undefined && isPersonal !== null) {
                const account_category = isPersonal ? "Personal" : "Business";
                const escapedAccountCategory = account_category.replace(/'/g, "''");
                whereConditions.push(`business_account_info.account_category = '${escapedAccountCategory}'`);
            }

            // Account type filter (optional)
            if (account_type && account_type.trim() !== '') {
                const escapedAccountType = account_type.replace(/'/g, "''");
                whereConditions.push(`business_account_info.account_type = '${escapedAccountType}'`);
            }

            // Currency type filter (optional)
            if (currency_type && currency_type.trim() !== '') {
                const escapedCurrencyType = currency_type.replace(/'/g, "''");
                whereConditions.push(`business_account_info.currency_type = '${escapedCurrencyType}'`);
            }

            // Bank ID filter (optional)
            if (bank_id) {
                whereConditions.push(`bank.id = "${bank_id}"`);
            }

            // Initial opening balance filter (optional)
            if (initial_opening_balance && initial_opening_balance.trim() !== '') {
                const initialBalanceNum = parseFloat(initial_opening_balance) || 0;
                whereConditions.push(`(
                business_account_info.initial_opening_balance IS NULL 
                OR business_account_info.initial_opening_balance = '' 
                OR business_account_info.initial_opening_balance = '-' 
                OR business_account_info.initial_opening_balance = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.initial_opening_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${initialBalanceNum}
            )`);
            }

            // Minimum balance filter (optional)
            if (minimum_balance && minimum_balance.trim() !== '') {
                const minimumBalanceNum = parseFloat(minimum_balance) || 0;
                whereConditions.push(`(
                business_account_info.minimum_balance IS NULL 
                OR business_account_info.minimum_balance = '' 
                OR business_account_info.minimum_balance = '-' 
                OR business_account_info.minimum_balance = 'N/A'
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.minimum_balance, ',', ''), '$', ''), '₹', ''), ' ', '') AS DECIMAL(15,2)) <= ${minimumBalanceNum}
            )`);
            }

            // Interest rate filter (optional)
            if (interest_rate_per_annum && interest_rate_per_annum.trim() !== '') {
                const interestRateNum = parseFloat(interest_rate_per_annum) || 0;
                whereConditions.push(`(
                business_account_info.interest_rate_per_annum IS NULL 
                OR business_account_info.interest_rate_per_annum = '' 
                OR business_account_info.interest_rate_per_annum = '-' 
                OR business_account_info.interest_rate_per_annum = 'N/A'
                OR TRIM(business_account_info.interest_rate_per_annum) = ''
                OR CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.interest_rate_per_annum, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4)) >= ${interestRateNum}
            )`);
            }

            // Build WHERE clause
            const whereClause = whereConditions.length > 0
                ? `WHERE ${whereConditions.join(' AND ')}`
                : '';

            const selectColumns = isKhmer
                ? `
                business_account_info.id,
                business_account_info.account_category_khr as account_category,
                business_account_info.account_type_khr as account_type,
                business_account_info.account_sub_type_khr as account_sub_type,
                business_account_info.currency_type_khr as currency_type,
                business_account_info.interest_rate_per_annum_khr as interest_rate_per_annum,
                business_account_info.initial_opening_balance_khr as initial_opening_balance,
                business_account_info.minimum_balance_khr as minimum_balance,
                business_account_info.benefits_khr as benefits,
                business_account_info.requirements_for_account_openings_khr as requirements_for_account_openings,
                business_account_info.commission,
                business_account_info.created_at,
                business_account_info.updated_at,
                business_account_info.bank_id as business_bank_id,
                bank.id as bank_id,
                bank.bank_name_khr as bank_name,
                bank.type_khr as bank_type
            `
                : `
                business_account_info.id,
                business_account_info.account_category,
                business_account_info.account_type,
                business_account_info.account_sub_type,
                business_account_info.currency_type,
                business_account_info.interest_rate_per_annum,
                business_account_info.initial_opening_balance,
                business_account_info.minimum_balance,
                business_account_info.benefits,
                business_account_info.requirements_for_account_openings,
                business_account_info.commission,
                business_account_info.created_at,
                business_account_info.updated_at,
                business_account_info.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.type as bank_type
            `;

            const dataQuery = `
            SELECT ${selectColumns}
            FROM business_account_info 
            INNER JOIN bank ON bank.id = business_account_info.bank_id
            ${whereClause}
            ORDER BY
                CASE 
                    WHEN business_account_info.interest_rate_per_annum IS NULL 
                         OR business_account_info.interest_rate_per_annum IN ('', '-', 'N/A')
                         OR TRIM(business_account_info.interest_rate_per_annum) = ''
                    THEN 0
                    ELSE 1
                END DESC,
                CASE 
                    WHEN business_account_info.interest_rate_per_annum IS NULL 
                         OR business_account_info.interest_rate_per_annum IN ('', '-', 'N/A')
                         OR TRIM(business_account_info.interest_rate_per_annum) = ''
                    THEN 0
                    ELSE CAST(REPLACE(REPLACE(REPLACE(REPLACE(business_account_info.interest_rate_per_annum, '%', ''), ' ', ''), '\t', ''), ',', '') AS DECIMAL(10,4))
                END DESC,
                business_account_info.created_at DESC
            LIMIT ${skip}, ${limit}
        `;

            const countQuery = `
            SELECT COUNT(*) as total
            FROM business_account_info 
            INNER JOIN bank ON bank.id = business_account_info.bank_id
            ${whereClause}
        `;

            const [businessAccountInfos, totalCountResult] = await Promise.all([
                this.accountInfoRepo.manager.query(dataQuery),
                this.accountInfoRepo.manager.query(countQuery)
            ]);

            console.log("totalCount: ", totalCountResult);

            const totalCount = totalCountResult[0]?.total || 0;
            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;

            return {
                message: 'Business account info fetched successfully',
                data: businessAccountInfos,
                pagination: {
                    currentPage: page,
                    limit: limit,
                    totalRecords: totalCount,
                    totalPages: totalPages,
                    hasNextPage: hasNextPage,
                    hasPreviousPage: hasPreviousPage,
                },
            };
        } catch (error) {
            console.log("Error in findall business accounts", error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch business account info', {
                cause: error
            });
        }
    }


    async create(createDto: CreateBusinessAccountDto): Promise<BusinessAccountInfo> {
        try {
            // Verify bank exists
            const bank = await this.bankRepo.findOne({
                where: { id: createDto.bank_id }
            });

            if (!bank) {
                throw new NotFoundException(`Bank with ID ${createDto.bank_id} not found`);
            }
            const commission = (
                createDto.commission !== undefined ||
                createDto.commission_type !== undefined ||
                createDto.commission_part_time !== undefined ||
                createDto.commission_type_part_time !== undefined
            ) ? {
                commission: createDto.commission,
                commission_type: createDto.commission_type,
                commission_part_time: createDto.commission_part_time,
                commission_type_part_time: createDto.commission_type_part_time,
            } : undefined;

            const accountInfo = this.accountInfoRepo.create({
                ...createDto,
                commission,
                bank: bank
            });

            return await this.accountInfoRepo.save(accountInfo);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to create business account');
        }
    }

    // async findOne(id: string): Promise<BusinessAccountInfo> {
    //     try {
    //         const accountInfo = await this.accountInfoRepo.findOne({
    //             where: { id },
    //             relations: ['bank']
    //         });

    //         if (!accountInfo) {
    //             throw new NotFoundException(`Business account with ID ${id} not found`);
    //         }

    //         return accountInfo;
    //     } catch (error) {
    //         if (error instanceof NotFoundException) {
    //             throw error;
    //         }
    //         throw new InternalServerErrorException('Failed to fetch business account');
    //     }
    // }

    async findOne(id: string, language: string = "ENG"): Promise<BusinessAccountInfo> {
        try {
            const isKhmer = language?.toUpperCase() === 'KHR';

            // Escape ID for SQL injection prevention
            const escapedId = id.replace(/'/g, "''");

            const query = `
            SELECT 
                business_account_info.id,
                business_account_info.account_category_khr,
                business_account_info.account_type_khr,
                business_account_info.account_sub_type_khr,
                business_account_info.currency_type_khr,
                business_account_info.interest_rate_per_annum_khr,
                business_account_info.initial_opening_balance_khr,
                business_account_info.minimum_balance_khr,
                business_account_info.benefits_khr,
                business_account_info.requirements_for_account_openings_khr,
                business_account_info.account_category,
                business_account_info.account_type,
                business_account_info.account_sub_type,
                business_account_info.currency_type,
                business_account_info.interest_rate_per_annum,
                business_account_info.initial_opening_balance,
                business_account_info.minimum_balance,
                business_account_info.benefits,
                business_account_info.requirements_for_account_openings,
                business_account_info.commission,
                business_account_info.created_at,
                business_account_info.updated_at,
                business_account_info.bank_id,
                bank.id as bank_id,
                bank.bank_name as bank_name,
                bank.bank_name_khr as bank_name_khr,
                bank.type as bank_type,
                bank.type_khr as bank_type_khr
            FROM business_account_info 
            INNER JOIN bank ON bank.id = business_account_info.bank_id
            WHERE business_account_info.id = '${escapedId}'
            LIMIT 1
        `;

            const result = await this.accountInfoRepo.manager.query(query);

            if (!result || result.length === 0) {
                throw new NotFoundException(`Business account with ID ${id} not found`);
            }

            return result[0];
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch business account');
        }
    }

    // Get accounts by bank ID
    async findByBankId(bankId: string): Promise<BusinessAccountInfo[]> {
        try {
            return await this.accountInfoRepo.find({
                where: { bank: { id: bankId } },
                relations: ['bank']
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to fetch accounts by bank');
        }
    }

    // async update(id: number, updateDto: UpdateBusinessAccountDto): Promise<BusinessAccountInfo> {
    //     try {
    //         const accountInfo = await this.findOne(id);

    //         if (updateDto.bank_id) {
    //             const bank = await this.bankRepo.findOne({
    //                 where: { id: updateDto.bank_id }
    //             });

    //             if (!bank) {
    //                 throw new NotFoundException(`Bank with ID ${updateDto.bank_id} not found`);
    //             }

    //             accountInfo.bank = bank;
    //         }

    //         Object.assign(accountInfo, updateDto);

    //         return await this.accountInfoRepo.save(accountInfo);
    //     } catch (error) {
    //         if (error instanceof NotFoundException) {
    //             throw error;
    //         }
    //         throw new InternalServerErrorException('Failed to update business account');
    //     }
    // }

    async update(id: string, updateDto: UpdateBusinessAccountDto): Promise<BusinessAccountInfo> {
        try {
            const accountInfo = await this.findOne(id);

            if (updateDto.bank_id) {
                const bank = await this.bankRepo.findOne({
                    where: { id: updateDto.bank_id }
                });

                if (!bank) {
                    throw new NotFoundException(`Bank with ID ${updateDto.bank_id} not found`);
                }

                accountInfo.bank = bank;
            }

            // Handle commission fields separately
            const {
                commission,
                commission_type,
                commission_part_time,
                commission_type_part_time,
                bank_id,
                ...restDto
            } = updateDto;

            // Update regular fields
            Object.assign(accountInfo, restDto);

            // Handle commission object update
            if (commission !== undefined || commission_type !== undefined ||
                commission_part_time !== undefined || commission_type_part_time !== undefined) {

                // Merge with existing commission data or create new
                accountInfo.commission = {
                    commission: commission ?? accountInfo.commission?.commission,
                    commission_type: commission_type ?? accountInfo.commission?.commission_type,
                    commission_part_time: commission_part_time ?? accountInfo.commission?.commission_part_time,
                    commission_type_part_time: commission_type_part_time ?? accountInfo.commission?.commission_type_part_time,
                };
            }

            return await this.accountInfoRepo.save(accountInfo);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to update business account');
        }
    }


    // Soft delete or hard delete business account
    async remove(id: string): Promise<{ message: string }> {
        try {
            const accountInfo = await this.findOne(id);
            await this.accountInfoRepo.remove(accountInfo);

            return { message: `Business account with ID ${id} deleted successfully` };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to delete business account');
        }
    }

    private cleanString(str: string): string {
        return str
            .replace(/[\n\r\t]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

}
