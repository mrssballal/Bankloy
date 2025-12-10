import { forwardRef, Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { Notification } from './entity/notification.entity';
import { NotificationController } from './notification.controller';
import { NotificationGateway } from './notification.gateway';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  providers: [NotificationService,NotificationGateway],
  exports: [NotificationService,NotificationGateway],
  imports:[TypeOrmModule.forFeature([Notification]),forwardRef(()=> AuthModule)],
  controllers: [NotificationController]
})
export class NotificationModule {}
