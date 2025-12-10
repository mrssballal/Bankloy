// src/bank/dto/create-bank.dto.ts
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateBankDto {
  @IsString()
  @IsNotEmpty()
  id: string;
}
