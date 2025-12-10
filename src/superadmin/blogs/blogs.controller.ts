import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/createBlogDto';
import { UpdateBlogDto } from './dto/updateBlogDto';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { diskStorage } from 'multer';
import { Public } from 'src/auth/decorators/publicDecorator';

@Controller('admin/blogs')
export class BlogsController {

  constructor(private readonly service: BlogsService) { }

  @Post()
  @HttpCode(200)
  @UseInterceptors(
    FileInterceptor('blogimage', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const slug = req.body.title?.toLowerCase().replace(/\s+/g, '-'); // blog title to slug
          const uniqueName = `${slug}-${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
    }),
  )
  async createBlog(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CreateBlogDto,
  ) {
    console.log('Received file:', file);
    console.log('Received body:', body);
    return this.service.create({
      ...body,
      image: `uploads/${file.filename}`,
    });
  }
  @Public()
  @Get()
  findAll(@Query("page", ParseIntPipe) page: number) {
    return this.service.findAll(page);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('blogimage', {
      storage: diskStorage({
        destination: './uploads',
        // filename: (req, file, cb) => {
        //   const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
        //   cb(null, uniqueName);
        // },
        filename: (req, file, cb) => {
          const slug = req.body.title?.toLowerCase().replace(/\s+/g, '-'); // blog title to slug
          const uniqueName = `${slug}-${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
    }),
  )
  async updateBlog(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UpdateBlogDto,
  ) {
    const updatedData = {
      ...body,
      ...(file && { image: `${file.filename}` }),
    };
    return this.service.update(id, updatedData);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
