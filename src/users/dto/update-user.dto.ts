import { IsOptional, IsString, IsEmail, IsBoolean, IsInt, IsNumber } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  country_code?: string;

  @IsOptional()
  @IsString()
  bank_id?: string;

  @IsOptional()
  @IsString()
  agent_user_type: string;
}
