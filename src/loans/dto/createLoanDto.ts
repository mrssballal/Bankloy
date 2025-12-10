// // import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';
// // import { Type } from 'class-transformer';

// // export class CreateLoanDto {
// //   @IsNotEmpty()
// //   @Type(() => Number)
// //   @IsNumber()
// //   bank_id: number;

// //   @IsNotEmpty()
// //   @Type(() => Number)
// //   @IsNumber()
// //   loanType_id: number;

// //   @IsOptional()
// //   @IsString()
// //   rate_of_interest_usd?: string;

// //   @IsOptional()
// //   @IsString()
// //   rate_of_interest_khr?: string;

// //   @IsOptional()
// //   @IsString()
// //   rate_of_interest_old_vehicle_usd?: string;

// //   @IsOptional()
// //   @IsString()
// //   rate_of_interest_new_vehicle_usd?: string;

// //   @IsOptional()
// //   @IsString()
// //   vehicle_type?: string;

// //   @IsOptional()
// //   @IsString()
// //   conditions?: string;

// //   @IsOptional()
// //   @IsString()
// //   loan_period?: string;

// //   @IsOptional()
// //   @IsString()
// //   loan_amount?: string;
// // }

// import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';
// import { Type } from 'class-transformer';

// export class CreateLoanDto {
//   @IsNotEmpty()
//   @Type(() => Number)
//   @IsNumber()
//   bank_id: number;

//   @IsNotEmpty()
//   @Type(() => Number)
//   @IsNumber()
//   loanType_id: number;

//   @IsOptional()
//   @IsString()
//   loan_sub_type?: string;

//   @IsOptional()
//   @IsString()
//   rate_of_interest_usd?: string;

//   @IsOptional()
//   @IsString()
//   rate_of_interest_khr?: string;

//   @IsOptional()
//   @IsString()
//   rate_of_interest_old_vehicle_usd?: string;

//   @IsOptional()
//   @IsString()
//   rate_of_interest_new_vehicle_usd?: string;

//   @IsOptional()
//   @IsString()
//   vehicle_type?: string;

//   @IsNotEmpty()
//   @IsString()
//   conditions: string;

//   @IsNotEmpty()
//   @IsString()
//   loan_period: string;

//   @IsNotEmpty()
//   @IsString()
//   loan_amount: string;

//   @IsNotEmpty()
//   @IsString()
//   minimum_loan_amount_usd: string;

//   @IsNotEmpty()
//   @IsString()
//   maximum_loan_amount_usd: string;

//   @IsNotEmpty()
//   @IsString()
//   minimum_loan_amount_khr: string;

//   @IsNotEmpty()
//   @IsString()
//   maximum_loan_amount_khr: string;

//   @IsNotEmpty()
//   @IsString()
//   minimum_loan_period: string;

//   @IsNotEmpty()
//   @IsString()
//   maximum_loan_period: string;
// }

// create-loan.dto.ts
import { IsNotEmpty, IsOptional, IsString, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLoanDto {
  @IsNotEmpty()
  @IsString()
  bank_id: string;

  @IsNotEmpty()
  @IsString()
  loanType_id: string;

  @IsOptional()
  @IsString()
  loan_sub_type?: string;

  @IsOptional()
  @IsString()
  loan_sub_type_khr?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_usd?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_usd_khr?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_khr?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_khr_khr?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_old_vehicle_usd?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_old_vehicle_usd_khr?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_new_vehicle_usd?: string;

  @IsOptional()
  @IsString()
  rate_of_interest_new_vehicle_usd_khr?: string;

  @IsOptional()
  @IsString()
  vehicle_type?: string;

  @IsOptional()
  @IsString()
  vehicle_type_khr?: string;

  @IsNotEmpty()
  @IsString()
  conditions: string;

  @IsOptional()
  @IsString()
  conditions_khr?: string;

  @IsNotEmpty()
  @IsString()
  loan_period: string;

  @IsOptional()
  @IsString()
  loan_period_khr?: string;

  @IsNotEmpty()
  @IsString()
  loan_amount: string;

  @IsOptional()
  @IsString()
  loan_amount_khr?: string;

  @IsNotEmpty()
  @IsString()
  minimum_loan_amount_usd: string;

  @IsOptional()
  @IsString()
  minimum_loan_amount_usd_khr?: string;

  @IsNotEmpty()
  @IsString()
  maximum_loan_amount_usd: string;

  @IsOptional()
  @IsString()
  maximum_loan_amount_usd_khr?: string;

  @IsNotEmpty()
  @IsString()
  minimum_loan_amount_khr: string;

  @IsOptional()
  @IsString()
  minimum_loan_amount_khr_khr?: string;

  @IsNotEmpty()
  @IsString()
  maximum_loan_amount_khr: string;

  @IsOptional()
  @IsString()
  maximum_loan_amount_khr_khr?: string;

  @IsNotEmpty()
  @IsString()
  minimum_loan_period: string;

  @IsOptional()
  @IsString()
  minimum_loan_period_khr?: string;

  @IsNotEmpty()
  @IsString()
  maximum_loan_period: string;

  @IsOptional()
  @IsString()
  maximum_loan_period_khr?: string;

  // Commission fields - flattened
  @IsNumber()
  @IsOptional()
  commission?: number;

  @IsEnum(['fixed', 'percent'])
  @IsOptional()
  commission_type?: 'fixed' | 'percent';

  @IsNumber()
  @IsOptional()
  commission_part_time?: number;

  @IsEnum(['fixed', 'percent'])
  @IsOptional()
  commission_type_part_time?: 'fixed' | 'percent';
}
