import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
export class CreateNotificationDto {
  @IsString()  
  user_id: string;

  @IsString()
  title: string;

  @IsString()
  message: string;
}
