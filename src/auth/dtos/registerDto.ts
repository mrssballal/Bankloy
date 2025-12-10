import { IsString, IsNotEmpty, IsEmail, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'john@example.com', description: 'User Phone' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'CGT456df78hbhj', description: 'Referral code' })
  @IsString()
  @IsOptional()
  referralCode?: string;

  @IsOptional()
  @IsString()
  agent_type?: string;
}