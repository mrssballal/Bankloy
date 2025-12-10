// src/notifications/notification.service.ts
import {
    Injectable,
    NotFoundException,
    InternalServerErrorException,
    HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entity/notification.entity';
import { CreateNotificationDto } from './dto/createNotificationDto';
import { NotificationGateway } from './notification.gateway';

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private notificationRepo: Repository<Notification>,
        private notificationGateway: NotificationGateway
    ) { }

    async sendNotification(dto: CreateNotificationDto) {
        try {
            const notification = this.notificationRepo.create({
                title: dto.title,
                message: dto.message,
                user: { id: dto.user_id },
            });

            const saved = await this.notificationRepo.save(notification);
            console.log(dto)
            this.notificationGateway.sendNotificationToUser(dto.user_id, saved);

            return {
                message: 'Notification sent successfully',
                data: saved,
            };
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to send notification', {
                cause: error,
            });
        }
    }

    async getUserNotifications(user_id: string, page: number = 1, limit: number = 10) {
        console.log(user_id)
        const [data, total] = await this.notificationRepo.findAndCount({
            where: { user: { id: user_id } },
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        const unseenCount = await this.notificationRepo.count({
            where: {
                user: { id: user_id },
                is_seen: false,
            },
        });

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            hasMore: page * limit < total,
            unseenCount,
        };
    }

    async markAsSeen(id: string, user_id: string) {
        try {
            const notification = await this.notificationRepo.findOne({ where: { id, user: { id: user_id } } });
            if (!notification) throw new NotFoundException('Notification not found');

            notification.is_seen = true;
            await this.notificationRepo.save(notification);

            return {
                message: 'Notification marked as seen',
                data: notification,
            };
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to mark as seen', {
                cause: error,
            });
        }
    }

    async markAllAsSeen(user_id: string) {
        try {
            const result = await this.notificationRepo.update(
                { user: { id: user_id }, is_seen: false },
                { is_seen: true },
            );

            return {
                message: 'All notifications marked as seen',
                updatedCount: result.affected,
            };
        } catch (error) {
            throw new InternalServerErrorException('Failed to mark all as seen', {
                cause: error,
            });
        }
    }
}
