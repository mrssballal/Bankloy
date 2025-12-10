import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepositRateDto {
  @ApiProperty()
  @IsString()
  id: string;
}
