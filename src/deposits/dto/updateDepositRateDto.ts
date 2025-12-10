import { PartialType } from '@nestjs/swagger';
import { CreateDepositRateDto } from './createDepositRateDto';

export class UpdateDepositRateDto extends PartialType(CreateDepositRateDto) {}
