// import { IsString, IsOptional, IsNumber } from 'class-validator';
// import { ApiProperty } from '@nestjs/swagger';

// export class CreateDepositRateDto {
//   @ApiProperty()
//   @IsNumber()
//   bank_id: number;

//   @ApiProperty()
//   @IsString()
//   currency_type: string;

//   @ApiProperty()
//   @IsString()
//   deposite_type: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   one_month?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   two_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   three_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   four_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   five_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   six_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   seven_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   eight_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   nine_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   ten_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   eleven_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   twelve_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   eighteen_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   twenty_four_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   thirty_six_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   forty_eight_months?: string;

//   @ApiProperty({ required: false })
//   @IsOptional() 
//   @IsString() 
//   sixty_months?: string;
// }

// create-deposit-rate.dto.ts
import { IsString, IsOptional, IsNumber, IsNotEmpty, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepositRateDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  bank_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  currency_type: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  currency_type_khr?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  deposite_type: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deposite_type_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  one_month?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  one_month_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  two_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  two_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  three_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  three_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  four_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  four_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  five_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  five_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  six_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  six_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  seven_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  seven_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  eight_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  eight_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  nine_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nine_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  ten_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ten_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  eleven_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  eleven_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  twelve_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  twelve_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  eighteen_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  eighteen_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  twenty_four_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  twenty_four_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  thirty_six_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  thirty_six_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  forty_eight_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  forty_eight_months_khr?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  sixty_months?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sixty_months_khr?: string;

  // Commission fields - flattened
  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  commission?: number;

  @ApiProperty({ required: false, enum: ['fixed', 'percent'] })
  @IsEnum(['fixed', 'percent'])
  @IsOptional()
  commission_type?: 'fixed' | 'percent';

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  commission_part_time?: number;

  @ApiProperty({ required: false, enum: ['fixed', 'percent'] })
  @IsEnum(['fixed', 'percent'])
  @IsOptional()
  commission_type_part_time?: 'fixed' | 'percent';
}
