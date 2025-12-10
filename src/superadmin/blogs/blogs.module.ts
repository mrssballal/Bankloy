import { Module } from '@nestjs/common';
import { BlogsController } from './blogs.controller';
import { BlogsService } from './blogs.service';
import { Blog } from './entity/blog.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  controllers: [BlogsController],
  providers: [BlogsService],
  imports:[TypeOrmModule.forFeature([Blog])]
})
export class BlogsModule {}
