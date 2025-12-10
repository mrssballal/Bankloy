import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    Req,
    ParseIntPipe,
    UploadedFiles,
    UseInterceptors,
    Patch,
    ParseEnumPipe,
    BadRequestException,
    Query
} from '@nestjs/common';
import { CustomerSupportService } from './customer-support.service';
import { CreateTicketDto, UpdateTicketDto } from './dto/ticket.dto';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { status } from './entity/ticket.entity';

class ReplyTicketDto {
    content: string;
}

@Controller('customer-support')
export class CustomerSupportController {
    constructor(private readonly supportService: CustomerSupportService) { }

    // Create a new ticket
    @Post('tickets')
    async create(@Body() createTicketDto: CreateTicketDto,@CurrentUser("user_id") user_id: string) {
        // Assuming user id is available in req.user.id from AuthGuard
        return this.supportService.create(createTicketDto, user_id);
    }

    // Get all tickets for the logged-in user
    @Get('tickets')
    async findAll(@CurrentUser("user_id") user_id: string,@Query("page") page:number,@Query("limit") limit:number,@Query("search") search:string) {
        return this.supportService.findAll(user_id,page,limit,search);
    }

    @Roles("admin")
    @Get('tickets/admin')
    async findAllForAdmin(@Query("page") page:number,@Query("limit") limit:number,@Query("search") search:string) {
        return this.supportService.findAllForAdmin(page,limit,search);
    }

    @Get('tickets/:id')
    async findOne(
        @Param('id') id: string,
        @CurrentUser("user_id") user_id: string,
    ) {
        return this.supportService.findOne(id, user_id);
    }

    // Update a ticket by id
    @Put('tickets/:id')
    async update(
        @Param('id') id: string,
        @Body() updateTicketDto: UpdateTicketDto,
    ) {
        return this.supportService.update(id, updateTicketDto);
    }

    // Delete a ticket by id
    @Delete('tickets/:id')
    async remove(@Param('id') id: string) {
        await this.supportService.remove(id);
        return { message: `Ticket with ID ${id} deleted successfully` };
    }

    // Reply to a ticket
    @Post('tickets/:id/reply')
    @UseInterceptors(
        FileFieldsInterceptor(
            [
                { name: 'attachments', maxCount: 5 }
            ],
            {
                storage: diskStorage({
                    destination: './uploads',
                    filename: (req, file, cb) => {
                        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
                        cb(null, uniqueName);
                    },
                }),
                fileFilter: (req, file, cb) => {
                    if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
                        cb(new BadRequestException('Only image/pdf files are allowed!'), false);
                    } else {
                        cb(null, true);
                    }
                },
            }
        )
    )
    async replyToTicket(
        @Param('id') id: string,
        @Body() body: any,
        @UploadedFiles() files: { attachments?: Express.Multer.File[] },
        @CurrentUser() user: any
    ) {
        const attachments = files.attachments?.map(file => ({
            filename: file.filename
        })) || [];
        console.log(body)
        // Assuming req.user has full user details with role
        return this.supportService.replyToTicket(id, user, body.content, attachments);
    }

    @Patch('tickets/:id/status')
    async updateStatus(
        @Param('id') id: string,
        @Body('status', new ParseEnumPipe(status)) statusValue: status,
    ) {
        return this.supportService.updateStatus(id, statusValue);
    }
}
