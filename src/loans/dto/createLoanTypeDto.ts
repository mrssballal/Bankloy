// import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

// export class CreateLoanTypeDto {
//   @IsNotEmpty()
//   @IsString()
//   name: string;

//   @IsNotEmpty()
//   @IsBoolean()
//   isMotorLoan: boolean;
// }

// create-loan-type.dto.ts
import { IsBoolean, IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateLoanTypeDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  name_khr?: string;

  @IsNotEmpty()
  @IsBoolean()
  isMotorLoan: boolean;
}
