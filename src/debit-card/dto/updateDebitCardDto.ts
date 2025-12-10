// dto/updateDebitCardDto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateDebitCardDto } from './createDebitCardDto';
import { IsOptional, IsNumber, IsPositive, IsString } from 'class-validator';

export class UpdateDebitCardDto extends PartialType(CreateDebitCardDto) {
  // All fields from CreateDebitCardDto are now optional
  // You can override specific validations if needed
  
  @IsOptional()
  @IsString()
  bank_id?: string; // Making bank_id optional for updates
}
