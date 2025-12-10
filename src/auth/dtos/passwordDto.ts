import {
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class passwordDto {
  @ApiProperty({ example: '586942', description: 'User OTP' })
  @IsString()
  @IsNotEmpty()
  password: string;  
}
