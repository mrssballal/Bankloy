import { PartialType } from '@nestjs/swagger';
import { CreateLeadDto } from './createLeadDto';

export class UpdateLeadDto extends PartialType(CreateLeadDto) {}
