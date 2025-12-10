import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class LoginDto {
  @ApiPropertyOptional({ example: 'john@example.com || 9909838888', description: 'User email address or User Phone Number' })
  @IsString()
  @IsOptional()
  emailOrPhone: string;

  @ApiProperty({ example: '586942', description: 'User OTP' })
  @IsString()
  @IsNotEmpty()
  password: string;  
}
