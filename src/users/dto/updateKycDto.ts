import { IsString, IsOptional, IsIn } from 'class-validator';

export class UpdateKycStatusDto {
  @IsString()
  @IsIn(['pending', 'approved', 'rejected'])
  status: string;

  @IsOptional()
  @IsString()
  rejection_reason?: string;
}
