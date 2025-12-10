// import { IsString, IsOptional, IsNotEmpty, IsNumber } from 'class-validator';

// export class CreateDebitCardDto {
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
//   @IsOptional()
//   annual_fees_usd?: string;

//   @IsString()
//   @IsOptional()
//   currency_conversion_fees?: string;

//   @IsString()
//   @IsOptional()
//   daily_purchase_withdrawal_amount_usd?: string;

//   @IsString()
//   @IsOptional()
//   purchase_withdraw_transaction_count?: string;

//   @IsString()
//   @IsOptional()
//   card_validity_years?: string;

//   @IsString()
//   @IsOptional()
//   remark?: string;

//   @IsNumber()
//   @IsNotEmpty()
//   bank_id: number;
// }

// create-debit-card.dto.ts
import { IsString, IsOptional, IsNotEmpty, IsNumber, IsEnum } from 'class-validator';

export class CreateDebitCardDto {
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
