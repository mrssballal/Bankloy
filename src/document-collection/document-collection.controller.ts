import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UploadedFile,
  UseInterceptors,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentCollectionService } from './document-collection.service';
import { CreateDocumentDto } from './dto/createDocument.dto';
import { UpdateDocumentDto } from './dto/updateDocument.dto';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { Public } from 'src/auth/decorators/publicDecorator';
import { GetAdminDocumentsQueryDto } from './dto/fetchAdminDocumentQuery.dto';

// @Public()
@Controller('documentCollection')
export class DocumentCollectionController {
  constructor(private readonly documentService: DocumentCollectionService) { }

  @Get('admin')
  @Roles("admin","institute")
  async getAdminDocuments(@Query() dto:GetAdminDocumentsQueryDto) {
    return this.documentService.getLeadDocumentsRequestWithQueryBuilderForAdmin(dto.lead_id,"",dto.page,dto.limit,dto.status,dto.searchString)
  }

  @Get('user')
  async getUserDocuments(@Query() dto:GetAdminDocumentsQueryDto) {
    return this.documentService.getLeadDocumentsRequestWithQueryBuilder(dto.lead_id,"",dto.page,dto.limit,dto.status,dto.searchString)
  }
  
  // @Get('user')
  // async getUserDocuments(@CurrentUser("user_id") requestor_id: number,@Query("page",ParseIntPipe) page:number,@Query("limit",ParseIntPipe) limit:number, @Query("user_id") user_id?: number,@Query("bank_id") bank_id?:string) {
  //   return this.documentService.getUserDocuments(requestor_id, user_id ?? 0 ,false,bank_id,page,limit);
  // }

  // @Get('banks')
  // async getDocumentsBanksByUser(@CurrentUser("user_id") requestor_id: number) {
  //   // return this.documentService
  //   return this.documentService.findBanksFromDocumentsByUser(requestor_id);
  // }

  @Post(":id/document-request")
  @Roles("admin","institute")
  async createDocument(@Body() dto: CreateDocumentDto,@Param("id") lead_id:string) {
    return this.documentService.createDocument(dto, lead_id);
  }

  @Patch('upload/:id')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
          cb(new Error('Only image/pdf files are allowed!'), false);
        } else {
          cb(null, true);
        }
      },
    }),
  )
  async updateDocumentFile(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.documentService.updateDocumentFile(id, file);
  }

  @Patch('document-request/:id/reject')
  @Roles("admin","institute")
  async rejectDocument(
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    if (!reason) throw new BadRequestException('Rejection reason is required');
    return this.documentService.rejectDocument(id, reason);
  }

  @Patch('document-request/:id')
  @Roles("admin","institute")
  async udpateDcoumentRequest(
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto,
  ) {
    return this.documentService.updateDocument(id,dto)
  }

  @Patch('/document-request/:id/accept')
  @Roles("admin","institute")
  async acceptDocument(
    @Param('id') id: string,
  ) {
    return this.documentService.acceptDocument(id);
  }

  @Delete('/document-request/:id')
  @Roles("admin","institute")
  async deleteDocument(@Param('id') id: string) {
    return this.documentService.removeDocument(id);
  }

  @Get('filter')
  @Roles("admin","institute")
  async filterByUser(
    @Query('fullName') fullName?: string,
    @Query('email') email?: string,
    @Query('phone') phone?: string,
  ) {
    return this.documentService.filterByUser(fullName, email, phone);
  }
}
