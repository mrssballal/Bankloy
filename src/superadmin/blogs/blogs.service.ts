// import { Injectable, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { CreateBlogDto } from './dto/createBlogDto';
// import { UpdateBlogDto } from './dto/updateBlogDto';
// import { Blog } from './entity/blog.entity';

// @Injectable()
// export class BlogsService {
//     constructor(
//     @InjectRepository(Blog)
//     private readonly repo: Repository<Blog>,
//   ) {}

//   async create(dto: CreateBlogDto): Promise<Blog> {
//     const blog = this.repo.create(dto);
//     return this.repo.save(blog);
//   }

//   async findAll(): Promise<Blog[]> {
//     return this.repo.find({ order: { created_at: 'DESC' } });
//   }

//   async findOne(id: number): Promise<Blog> {
//     const blog = await this.repo.findOne({ where: { id } });
//     if (!blog) throw new NotFoundException('Blog not found');
//     return blog;
//   }

//   async update(id: number, dto: UpdateBlogDto): Promise<Blog> {
//     const blog = await this.findOne(id);
//     Object.assign(blog, dto);
//     return this.repo.save(blog);
//   }

//   async remove(id: number): Promise<void> {
//     const result = await this.repo.delete(id);
//     if (result.affected === 0) throw new NotFoundException('Blog not found');
//   }
// }

import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBlogDto } from './dto/createBlogDto';
import { UpdateBlogDto } from './dto/updateBlogDto';
import { Blog } from './entity/blog.entity';
import { Roles } from 'src/auth/decorators/rolesDecorator';

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(Blog)
    private readonly repo: Repository<Blog>,
  ) {}

  async create(dto: CreateBlogDto): Promise<any> {
    try {
      const blog = this.repo.create(dto);
      const saved = await this.repo.save(blog);
      return {
        message: 'Blog created successfully',
        data: saved,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create blog', {
        cause: error,
      });
    }
  }


  // async findAll(page:number): Promise<any> {
  //   try {
  //     const limit = 6;
  //     const blogs = await this.repo.find({ order: { created_at: 'DESC' } });
  //     return {
  //       message: 'Blogs fetched successfully',
  //       count: blogs.length,
  //       data: blogs,
  //     };
  //   } catch (error) {
  //     throw new InternalServerErrorException('Failed to fetch blogs', {
  //       cause: error,
  //     });
  //   }
  // }
  async findAll(page: number): Promise<any> {
  try {
    const limit = 6; // You can make this configurable via query param if needed
    const skip = (page - 1) * limit;

    const [blogs, total] = await this.repo.findAndCount({
      order: { created_at: 'DESC' },
      skip,
      take: limit,
    });

    return {
      message: 'Blogs fetched successfully',
      count: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: blogs,
    };
  } catch (error) {
    throw new InternalServerErrorException('Failed to fetch blogs', {
      cause: error,
    });
  }
}


  async findOne(id: string): Promise<any> {
    try {
      const blog = await this.repo.findOne({ where: { id } });
      if (!blog) throw new NotFoundException('Blog not found');
      return {
        message: 'Blog fetched successfully',
        data: blog,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to get blog', {
        cause: error,
      });
    }
  }


  async update(id: string, dto: UpdateBlogDto): Promise<any> {
    try {
      const { data: blog } = await this.findOne(id);
      Object.assign(blog, dto);
      const updated = await this.repo.save(blog);
      return {
        message: 'Blog updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update blog', {
        cause: error,
      });
    }
  }


  async remove(id: string): Promise<any> {
    try {
      const result = await this.repo.delete(id);
      if (result.affected === 0) throw new NotFoundException('Blog not found');

      return {
        message: 'Blog deleted successfully',
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete blog', {
        cause: error,
      });
    }
  }
}

