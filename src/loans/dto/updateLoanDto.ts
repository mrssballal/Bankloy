import { PartialType } from '@nestjs/swagger';
import { CreateLoanDto } from './createLoanDto';

export class UpdateAutoLoanDto extends PartialType(CreateLoanDto) {}
