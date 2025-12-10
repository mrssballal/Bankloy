// // create-credit-card.dto.ts
// import { IsString, IsNotEmpty, IsNumber, IsInt, Min } from 'class-validator';

// export class CreateCreditCardDto {
//   @IsString()
//   @IsNotEmpty()
//   card_category: string;

//   @IsString()
//   @IsNotEmpty()
//   card_type: string;

//   @IsString()
//   @IsNotEmpty()
//   card_name: string;

//   @IsString()
//   @IsNotEmpty()
//   annual_fees_usd: string;

//   @IsString()
//   @IsNotEmpty()
//   currency_conversion_fees: string;

//   @IsString()
//   @IsNotEmpty()
//   interest_rate_cash_advance_monthly: string;

//   @IsString()
//   @IsNotEmpty()
//   interest_rate_purchase_monthly: string;

//   @IsString()
//   @IsNotEmpty()
//   interest_free_period_days: string;

//   @IsString()
//   @IsNotEmpty()
//   late_payment_fees: string;

//   @IsString()
//   @IsNotEmpty()
//   minimum_monthly_repayment: string;

//   @IsString()
//   @IsNotEmpty()
//   credit_limit_offer: string;

//   @IsString()
//   @IsNotEmpty()
//   daily_purchase_withdrawal_amount_usd: string;

//   @IsString()
//   @IsNotEmpty()
//   purchase_withdraw_transaction_count: string;

//   @IsString()
//   @IsNotEmpty()
//   card_validity_years: string;

//   @IsString()
//   @IsNotEmpty()
//   remark: string;

//   @IsInt()
//   @Min(1)
//   bank_id: number;
// }

// create-credit-card.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, Min, IsEnum } from 'class-validator';

export class CreateCreditCardDto {
  @IsString()
  @IsNotEmpty()
  card_category: string;

  @IsString()
  @IsOptional()
  card_category_khr?: string;

  @IsString()
  @IsNotEmpty()
  card_type: string;

  @IsString()
  @IsOptional()
  card_type_khr?: string;

  @IsString()
  @IsNotEmpty()
  card_name: string;

  @IsString()
  @IsOptional()
  card_name_khr?: string;

  @IsString()
  @IsOptional()
  annual_fees_usd?: string;

  @IsString()
  @IsOptional()
  annual_fees_usd_khr?: string;

  @IsString()
  @IsOptional()
  currency_conversion_fees?: string;

  @IsString()
  @IsOptional()
  currency_conversion_fees_khr?: string;

  @IsString()
  @IsOptional()
  interest_rate_cash_advance_monthly?: string;

  @IsString()
  @IsOptional()
  interest_rate_cash_advance_monthly_khr?: string;

  @IsString()
  @IsOptional()
  interest_rate_purchase_monthly?: string;

  @IsString()
  @IsOptional()
  interest_rate_purchase_monthly_khr?: string;

  @IsString()
  @IsOptional()
  interest_free_period_days?: string;

  @IsString()
  @IsOptional()
  interest_free_period_days_khr?: string;

  @IsString()
  @IsOptional()
  late_payment_fees?: string;

  @IsString()
  @IsOptional()
  late_payment_fees_khr?: string;

  @IsString()
  @IsOptional()
  minimum_monthly_repayment?: string;

  @IsString()
  @IsOptional()
  minimum_monthly_repayment_khr?: string;

  @IsString()
  @IsOptional()
  credit_limit_offer?: string;

  @IsString()
  @IsOptional()
  credit_limit_offer_khr?: string;

  @IsString()
  @IsOptional()
  daily_purchase_withdrawal_amount_usd?: string;

  @IsString()
  @IsOptional()
  daily_purchase_withdrawal_amount_usd_khr?: string;

  @IsString()
  @IsOptional()
  purchase_withdraw_transaction_count?: string;

  @IsString()
  @IsOptional()
  purchase_withdraw_transaction_count_khr?: string;

  @IsString()
  @IsOptional()
  card_validity_years?: string;

  @IsString()
  @IsOptional()
  card_validity_years_khr?: string;

  @IsString()
  @IsOptional()
  remark?: string;

  @IsString()
  @IsOptional()
  remark_khr?: string;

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

  @IsString()
  @IsNotEmpty()
  bank_id: string;
}

