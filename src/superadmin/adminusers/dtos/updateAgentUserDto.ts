import { IsEmail, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({ example: 'new@example.com', description: 'Updated email address', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'agent', description: 'Updated role', required: false })
  @IsString()
  @IsOptional()
  role?: string;

  @ApiProperty({ example: 123456, description: 'Updated OTP', required: false })
  @IsNumber()
  @IsOptional()
  otp?: number;

  @ApiProperty({ example: 2, description: 'Updated bank ID', required: false })
  @IsString()
  @IsOptional()
  bank_id?: string;

  @ApiProperty({ example: false, description: 'OTP usage flag', required: false })
  @IsOptional()
  used?: boolean;

  @ApiProperty({ example: 3, description: 'Number of OTP attempts', required: false })
  @IsNumber()
  @IsOptional()
  attempts?: number;
}
