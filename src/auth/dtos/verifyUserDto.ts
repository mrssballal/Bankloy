// import { IsString, IsNotEmpty, IsEmail, IsNumber } from 'class-validator';
// import { ApiProperty } from '@nestjs/swagger';

// export class VerifyUserDto {
//   @ApiProperty({ example: 'john@example.com', description: 'User email address' })
//   @IsEmail()
//   @IsNotEmpty()
//   email: string;

//   @ApiProperty({ example: 'john@example.com', description: 'User Phone' })
//   @IsString()
//   @IsNotEmpty()
//   phone: string;

//   @ApiProperty({ example: '586942', description: 'User Otp' })
//   @IsNumber()
//   @IsNotEmpty()
//   email_otp: number;

//   @ApiProperty({ example: '586942', description: 'User Otp' })
//   @IsNumber()
//   @IsNotEmpty()
//   phone_otp: number;
// }

import {
  IsEmail,
  IsOptional,
  IsString,
  IsNumber,
  Validate,
  ValidateIf,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

@ValidatorConstraint({ name: 'EitherEmailOrPhone', async: false })
class EitherEmailOrPhoneConstraint implements ValidatorConstraintInterface {
  validate(_: any, args: ValidationArguments) {
    const obj = args.object as any;

    const hasEmailSet = !!obj.email && obj.email_otp != null;
    const hasPhoneSet = !!obj.phone && obj.phone_otp != null;

    return hasEmailSet || hasPhoneSet;
    // return (hasEmailSet && !hasPhoneSet) || (!hasEmailSet && hasPhoneSet);
  }

  defaultMessage(args: ValidationArguments) {
    return 'Either (email + email_otp) or (phone + phone_otp) must be provided';
  }
}

export class VerifyUserDto {
  @ApiProperty({ example: 'john@example.com', description: 'User email address' })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty({ example: '586942', description: 'Email OTP' })
  @IsNumber()
  @IsOptional()
  email_otp: number;

  @ApiProperty({ example: '+919876543210', description: 'User phone' })
  @IsString()
  @IsOptional()
  phone: string;

  @ApiProperty({ example: '586942', description: 'Phone OTP' })
  @IsNumber()
  @IsOptional()
  phone_otp: number;

  @Validate(EitherEmailOrPhoneConstraint)
  checkEitherEmailOrPhone: boolean;
}
