import { PartialType } from '@nestjs/mapped-types';
import { CreateBlogDto } from './createBlogDto';

export class UpdateBlogDto extends PartialType(CreateBlogDto) {}
