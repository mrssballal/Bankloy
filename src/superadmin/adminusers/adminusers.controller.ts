import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { CreateUserDto } from './dtos/createAgentUserDto';
import { UpdateUserDto } from './dtos/updateAgentUserDto';
import { AdminusersService } from './adminusers.service';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('adminusers')
export class AdminusersController {

  constructor(private readonly userService: AdminusersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get('/getcurrentuser')
  findOne(@CurrentUser("user_id") id:string) {
    return this.userService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.userService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
