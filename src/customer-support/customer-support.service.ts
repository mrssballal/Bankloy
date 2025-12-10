import { Injectable, BadRequestException, HttpException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Ticket } from './entity/ticket.entity';
import { CreateTicketDto, UpdateTicketDto } from './dto/ticket.dto';
import { NotificationGateway } from 'src/notification/notification.gateway';
import { NotificationService } from 'src/notification/notification.service';
import { User } from 'src/users/entity/user.entity';
import { Attachment } from './entity/attachments.entity';
import { Message, MessageDirection } from './entity/messages.entity';
import { status } from './entity/ticket.entity';
import { CreateNotificationDto } from 'src/notification/dto/createNotificationDto';
import { AuthService } from 'src/auth/auth.service';
import { title } from 'process';

@Injectable()
export class CustomerSupportService {
    constructor(
        @InjectRepository(Ticket)
        private readonly ticketRepo: Repository<Ticket>,
        private gateway: NotificationGateway,
        private notificationService: NotificationService,
        private authService: AuthService
    ) { }

    async create(createTicketDto: CreateTicketDto, userId: string): Promise<Ticket> {
        try {
            const ticket = this.ticketRepo.create({ subject: createTicketDto.subject, description: createTicketDto.description, user: { id: userId } });
            return await this.ticketRepo.save(ticket);
        } catch (error) {
            console.log('Error in create ticket', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to create ticket', { cause: error });
        }
    }

    //   async findAll(userId:number): Promise<Ticket[]> {
    //     try {
    //       const tickets = await this.ticketRepo.find({where:{user:{id:userId}}, relations: ['user', 'messages', 'messages.attachments'] });
    //       if (!tickets || tickets.length === 0) {
    //         throw new NotFoundException('No tickets found');
    //       }
    //       return tickets;
    //     } catch (error) {
    //       console.log('Error in findAll tickets', error);
    //       if (error instanceof HttpException) throw error;
    //       throw new InternalServerErrorException('Failed to fetch tickets', { cause: error });
    //     }
    //   }

    //   async findAllForAdmin(): Promise<Ticket[]> {
    //     try {
    //       const tickets = await this.ticketRepo.find({ relations: ['user', 'messages', 'messages.attachments'] });
    //       if (!tickets || tickets.length === 0) {
    //         throw new NotFoundException('No tickets found');
    //       }
    //       return tickets;
    //     } catch (error) {
    //       console.log('Error in findAll tickets', error);
    //       if (error instanceof HttpException) throw error;
    //       throw new InternalServerErrorException('Failed to fetch tickets', { cause: error });
    //     }
    //   }

    async findAll(
        userId: string,
        page = 1,
        limit = 10,
        search?: string,
    ): Promise<{ data: Ticket[]; pagination: any }> {
        try {
            const whereConditions: any = { user: { id: userId } };
            if (search && search.trim() !== '') {
                whereConditions.subject = ILike(`%${search}%`); // case-insensitive LIKE
            }

            const [tickets, total] = await this.ticketRepo.findAndCount({
                where: whereConditions,
                relations: ['user', 'messages', 'messages.attachments'],
                skip: (page - 1) * limit,
                take: limit,
                order: { created_at: 'DESC' },
            });

            // if (!tickets || tickets.length === 0) {
            //     throw new NotFoundException('No tickets found');
            // }

            return {
                data: tickets,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            console.log('Error in findAll tickets', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to fetch tickets', { cause: error });
        }
    }

    async findAllForAdmin(
        page = 1,
        limit = 10,
        search?: string,
    ): Promise<{ data: Ticket[]; pagination: any }> {
        try {
            const whereConditions: any = {};
            if (search && search.trim() !== '') {
                whereConditions.subject = ILike(`%${search}%`);
            }

            const [tickets, total] = await this.ticketRepo.findAndCount({
                where: whereConditions,
                relations: ['user', 'messages', 'messages.attachments'],
                skip: (page - 1) * limit,
                take: limit,
                order: { created_at: 'DESC' },
            });

            // if (!tickets || tickets.length === 0) {
            //     throw new NotFoundException('No tickets found');
            // }

            return {
                data: tickets,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        } catch (error) {
            console.log('Error in findAll tickets', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to fetch tickets', { cause: error });
        }
    }

    async findOne(id: string, user_id: string): Promise<Ticket> {
        try {
            if (!id) {
                throw new BadRequestException('Invalid ticket ID');
            }

            const ticket = await this.ticketRepo.findOne({
                where: { id },
                relations: ['user', 'messages', 'messages.attachments'],
            });

            if (!ticket) {
                throw new NotFoundException(`Ticket with ID ${id} not found`);
            }
            // this.gateway.handleLeaveAllRooms(user_id)
            this.gateway.handleJoinRoom(user_id, "room" + ticket.id)
            return ticket;
        } catch (error) {
            console.log('Error in findOne ticket', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to fetch ticket', { cause: error });
        }
    }

    async update(id: string, updateTicketDto: UpdateTicketDto): Promise<Ticket> {
        try {
            const existingTicket = await this.ticketRepo.findOne({ where: { id } });
            if (!existingTicket) {
                throw new NotFoundException(`Ticket with ID ${id} not found`);
            }

            Object.assign(existingTicket, updateTicketDto);
            return await this.ticketRepo.save(existingTicket);
        } catch (error) {
            console.log('Error in update ticket', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to update ticket', { cause: error });
        }
    }

    async remove(id: string): Promise<void> {
        try {
            const ticket = await this.ticketRepo.findOne({ where: { id } });
            if (!ticket) {
                throw new NotFoundException(`Ticket with ID ${id} not found`);
            }
            // await this.ticketRepo.remove(ticket);
            await this.ticketRepo.softRemove(ticket);
        } catch (error) {
            console.log('Error in remove ticket', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to delete ticket', { cause: error });
        }
    }

    async replyToTicket(
        ticketId: string,
        user: any,
        content: string,
        attachments?: { filename: string }[]
    ): Promise<Message> {
        try {
            const ticket = await this.ticketRepo.findOne({ where: { id: ticketId }, relations: ['messages', 'user', 'user.kyc'] });
            if (!ticket) {
                throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
            }

            // Determine message direction based on user role
            const direction = (user.role === 'user') ? MessageDirection.INBOUND : MessageDirection.OUTBOUND;

            const message = new Message();
            message.content = content;
            message.direction = direction;
            message.ticket = ticket;

            if (attachments && attachments.length > 0) {
                message.attachments = attachments.map(att => {
                    const attachment = new Attachment();
                    attachment.filename = att.filename;
                    return attachment;
                });
            }

            // Save message (cascade will handle attachments)
            const savedMessage = await this.ticketRepo.manager.save(Message, message);
            const data = {
                room: "room" + ticketId,
                message: savedMessage,
                role: user.role
            }
            this.gateway.handleMessageToRoom(user.user_id, data)
            if (user.role == "user") {
                const notification: CreateNotificationDto = {
                    "title": "Customer support",
                    "message": "1 new message from user " + user.user_id,
                    "user_id": "e9f51b78-6c5e-4dff-a624-6c5e3faa1f17"
                }
                this.notificationService.sendNotification(notification);
                this.authService.sendGlobalTemplateEmail({ toEmail: "supriya.b@mindstack.in", toName: "supriya", variables: { title: "Customer Support", name: ticket.user.kyc?.full_name || "" } ,is_admin:true})
            }
            else {
                const notification: CreateNotificationDto = {
                    "title": "Customer support",
                    "message": "1 new message from admin",
                    "user_id": ticket.user.id
                }
                this.notificationService.sendNotification(notification);
                this.authService.sendGlobalTemplateEmail({ toEmail: ticket.user.email, toName: ticket.user.kyc?.full_name || " ", variables: { title: "Customer Support", name: ticket.user.kyc?.full_name || "" } })
            }
            console.log(savedMessage)

            return savedMessage;
        } catch (error) {
            console.log('Error in replyToTicket', error);
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to reply to ticket', { cause: error });
        }
    }
    async updateStatus(id: string, newStatus: status): Promise<Ticket> {
        try {
            const ticket = await this.ticketRepo.findOneBy({ id });
            if (!ticket) {
                throw new NotFoundException(`Ticket with ID ${id} not found`);
            }
            ticket.status = newStatus;
            const updatedTicket = await this.ticketRepo.save(ticket);
            return updatedTicket;
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to update ticket status', { cause: error });
        }
    }
}
