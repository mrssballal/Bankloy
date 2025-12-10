// import { IsOptional, IsString, IsDateString } from "class-validator";

// export class KycSubmissionDto {
//   // @IsString() phone: string;
//   // @IsString() email: string;
//    @IsString() full_name: string;
//    @IsDateString() date_of_birth: string;
//    @IsString() gender: string;
//    @IsString() nationality: string;
//    @IsString() residential_address: string;
//    @IsString() national_id_number: string;
//   //  @IsString() upload_id_proof_front: string;
//   //  @IsString() upload_id_proof_back: string;
//   //  @IsString() upload_selfie_with_id: string;
//    @IsString() employment_status: string;
//    @IsString() monthly_income_range: string;
//    @IsString() purpose_of_account: string;
//    @IsString() preferred_language: string;
//   //  @IsString() @IsOptional() email: string;
//   //  @IsString() @IsOptional() phone: string;
// }

import { IsOptional, IsString, IsDateString } from "class-validator";

export class KycSubmissionDto {
  // @IsOptional()
  @IsString()
  full_name?: string;

  // @IsOptional()
  @IsDateString()
  date_of_birth?: string;

  // @IsOptional()
  @IsString()
  gender?: string;

  // @IsOptional()
  @IsString()
  nationality?: string;

  // @IsOptional()
  @IsString()
  residential_address?: string;

  // @IsOptional()
  @IsString()
  national_id_number?: string;

  // @IsOptional()
  @IsString()
  employment_status?: string;

  // @IsOptional()
  @IsString()
  monthly_income_range?: string;

  // @IsOptional()
  @IsString()
  purpose_of_account?: string;

  // @IsOptional()
  @IsString()
  preferred_language?: string;

  // @IsOptional()
  // @IsString()
  // email?: string;

  // // @IsOptional()
  // @IsString()
  // phone?: string;
}
