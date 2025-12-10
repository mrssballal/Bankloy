// // src/bank/dto/create-bank.dto.ts
// import { IsString } from 'class-validator';

// export class CreateBankDto {
//   @IsString()
//   bank_name: string;

//   @IsString()
//   type: string;
// }

// src/bank/dto/create-bank.dto.ts
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateBankDto {
  @IsString()
  @IsNotEmpty()
  bank_name: string;

  @IsString()
  @IsOptional()
  bank_name_khr?: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsOptional()
  type_khr?: string;
}
