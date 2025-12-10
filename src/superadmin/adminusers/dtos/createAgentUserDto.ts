import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'agent', description: 'Role of the user: customer, agent, admin' })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({ example: 1, description: 'Bank ID (required if role is agent)', required: false })
  @IsString()
  @IsOptional()
  bank_id?: string;
}
