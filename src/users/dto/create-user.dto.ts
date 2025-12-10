import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNumber, IsOptional, IsString, ValidateIf, Matches } from "class-validator";

export class CreateUserDto {
  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456789', description: 'User Phone (9 digits)' })
  @IsString()
  @Matches(/^[0-9+\-\s]{9}$/, {
    message: 'Enter a valid phone number(9 digits)'
  })
  phone: string;

  @ApiProperty({ example: 'user', description: 'User role ' })
  @IsString()
  role: string;

  @ApiProperty({ example: 'part_time', description: 'the duration spent on work' })
  @IsOptional()
  @IsString()
  agent_type: string;

  @ApiProperty({ example: 1, description: 'Bank id ' })
  @ValidateIf(o => o.role === 'institute')
  @IsString()
  bank_id: string;
}
