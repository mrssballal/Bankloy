import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  Patch,
  ParseIntPipe,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/createNotificationDto';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async getUserNotifications(@Query("page",ParseIntPipe) page:number,@Query("limit",ParseIntPipe) limit:number,@CurrentUser("user_id") userId: string) {
    return await this.notificationService.getUserNotifications(userId,page,limit);
  }

  @Post()
  async createNotification(@Body() dto:CreateNotificationDto)
  {
    return await this.notificationService.sendNotification(dto)
  }

  @Patch(':id/seen')
  async markAsSeen(@Param('id') id: string, @CurrentUser("user_id") user_id:string) {
    return await this.notificationService.markAsSeen(id,user_id);
  }

  @Patch('/allseen')
  async markAllAsSeen(@CurrentUser("user_id") user_id:string) {
    return await this.notificationService.markAllAsSeen(user_id);
  }
}

