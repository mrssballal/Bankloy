import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';

export class CreateDocumentDto {
  @IsString()
  title: string;

  @IsString()
  description: string;
}
