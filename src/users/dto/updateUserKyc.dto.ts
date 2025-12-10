import { PartialType } from '@nestjs/mapped-types';
import { KycSubmissionDto } from './userkyc.dto';

export class UpdateKycSubmissionDto extends PartialType(KycSubmissionDto) {}
