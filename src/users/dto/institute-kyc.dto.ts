import { IsEmail, IsOptional, IsString } from 'class-validator';

export class InstitutionDetailsDto {
  @IsOptional()
  @IsString()
  institutionLegalName?: string;

  @IsOptional()
  @IsString()
  institutionType?: string;

  @IsOptional()
  @IsString()
  registrationLicenseNumber?: string;

//   @IsOptional()
//   @IsString()
//   taxRegistrationCertificateUpload?: string;
}

export class BrandingAddressDto {
  @IsOptional()
  @IsString()
  headOfficeAddress?: string;

  @IsOptional()
  @IsString()
  websiteURL?: string;

  // @IsOptional()
  // @IsString()
  // logoUpload?: string;
}

export class AuthorizedContactDto {
  @IsOptional()
  @IsString()
  authorizedFullName?: string;

  @IsOptional()
  @IsString()
  authorizedDesignation?: string;

  @IsOptional()
  @IsEmail()
  authorizedContactEmail?: string;

  @IsOptional()
  @IsString()
  authorizedContactMobileNumber?: string;

  @IsOptional()
  @IsString()
  authorizationLetterUpload?: string;
}

export class ComplianceSecurityDto {
  @IsOptional()
  @IsString()
  complianceLicenseUpload?: string;

  @IsOptional()
  @IsString()
  regulatoryApprovalUpload?: string;

  @IsOptional()
  @IsString()
  preferredLanguage?: string;
}
