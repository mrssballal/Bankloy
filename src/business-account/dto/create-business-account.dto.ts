// // dto/create-business-account.dto.ts
// import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

// export class CreateBusinessAccountDto {
//     @IsString()
//     @IsNotEmpty()
//     account_category: string;

//     @IsString()
//     @IsNotEmpty()
//     account_type: string;

//     @IsString()
//     @IsNotEmpty()
//     account_sub_type: string;

//     @IsString()
//     @IsNotEmpty()
//     currency_type: string;

//     @IsString()
//     @IsOptional()
//     interest_rate_per_annum?: string;

//     @IsString()
//     @IsOptional()
//     initial_opening_balance?: string;

//     @IsString()
//     @IsOptional()
//     minimum_balance?: string;

//     @IsString()
//     @IsOptional()
//     benefits?: string;

//     @IsString()
//     @IsOptional()
//     requirements_for_account_openings?: string;

//     @IsNotEmpty()
//     bank_id: number;
// }

// dto/create-business-account.dto.ts
import { IsString, IsOptional, IsNotEmpty, IsNumber, IsEnum } from 'class-validator';

export class CreateBusinessAccountDto {
    @IsString()
    @IsNotEmpty()
    account_category: string;

    @IsString()
    @IsOptional()
    account_category_khr?: string;

    @IsString()
    @IsNotEmpty()
    account_type: string;

    @IsString()
    @IsOptional()
    account_type_khr?: string;

    @IsString()
    @IsNotEmpty()
    account_sub_type: string;

    @IsString()
    @IsOptional()
    account_sub_type_khr?: string;

    @IsString()
    @IsNotEmpty()
    currency_type: string;

    @IsString()
    @IsOptional()
    currency_type_khr?: string;

    @IsString()
    @IsOptional()
    interest_rate_per_annum?: string;

    @IsString()
    @IsOptional()
    interest_rate_per_annum_khr?: string;

    @IsString()
    @IsOptional()
    initial_opening_balance?: string;

    @IsString()
    @IsOptional()
    initial_opening_balance_khr?: string;

    @IsString()
    @IsOptional()
    minimum_balance?: string;

    @IsString()
    @IsOptional()
    minimum_balance_khr?: string;

    @IsString()
    @IsOptional()
    benefits?: string;

    @IsString()
    @IsOptional()
    benefits_khr?: string;

    @IsString()
    @IsOptional()
    requirements_for_account_openings?: string;

    @IsString()
    @IsOptional()
    requirements_for_account_openings_khr?: string;

    // Commission fields - flattened
    @IsNumber()
    commission?: number;

    @IsEnum(['fixed', 'percent'])
    commission_type?: 'fixed' | 'percent';

    @IsNumber()
    commission_part_time?: number;

    @IsEnum(['fixed', 'percent'])
    commission_type_part_time?: 'fixed' | 'percent';

    @IsString()
    @IsNotEmpty()
    bank_id: string;
}

