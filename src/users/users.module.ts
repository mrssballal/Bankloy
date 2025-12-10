import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Blog } from 'src/superadmin/blogs/entity/blog.entity';
import { UserKyc } from './entity/userkyc.entity';
import { User } from './entity/user.entity';
import { InstituteKyc } from './entity/instituteKyc.entity';
import { NotificationModule } from 'src/notification/notification.module';
import { AuthModule } from 'src/auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports:[forwardRef(()=>AuthModule),HttpModule,TypeOrmModule.forFeature([UserKyc,User,InstituteKyc]),NotificationModule,forwardRef(() => AuthModule)],
  exports:[UsersService]
})
export class UsersModule {}
