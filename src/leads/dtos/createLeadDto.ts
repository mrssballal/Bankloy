// src/leads/dto/create-lead.dto.ts
import { IsString, IsOptional, IsEmail, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLeadDto {
  @ApiProperty()
  @IsString()
  product_type: string;

  @ApiProperty()
  @IsString()
  product_sub_type: string;

  @ApiProperty()
  @IsString()
  product_id: string;

  @ApiProperty()
  @IsString()
  bank_id: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  amount: string;
}
