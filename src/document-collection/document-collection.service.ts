// import {
//   Injectable,
//   NotFoundException,
//   InternalServerErrorException,
//   HttpException,
//   BadRequestException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { DocumentCollection } from './entity/documentcollection.entity';
// import { User } from 'src/users/entity/user.entity';
// import { CreateDocumentDto } from './dto/createDocument.dto';
// import { UpdateDocumentDto } from './dto/updateDocument.dto';
// import { NotificationGateway } from 'src/notification/notification.gateway';
// import { NotificationService } from 'src/notification/notification.service';

// @Injectable()
// export class DocumentCollectionService {
//   constructor(
//     @InjectRepository(DocumentCollection)
//     private readonly documentRepository: Repository<DocumentCollection>,
//     @InjectRepository(User)
//     private readonly userRepository: Repository<User>,
//     private readonly notificationService: NotificationService,
//   ) { }

//   async getLeadDocumentsRequest(
//     requestor_id: number,
//     user_id: number,
//     flag: boolean = true,
//     bank_id: string = "",
//     page: number = 1,
//     limit: number = 10
//   ) {
//     try {
//       console.log(user_id);
//       const updatedUserId = flag ? user_id : requestor_id;
//       console.log("In Document Collection");
//       console.log("bank_id : ", bank_id);

//       const skip = (page - 1) * limit;

//       const whereCondition = bank_id === ''
//         ? { user: { id: updatedUserId } }
//         : { user: { id: updatedUserId }, bank: { id: parseInt(bank_id) } };

//       const [documents, total] = await this.documentRepository.findAndCount({
//         where: whereCondition,
//         order: { submitted_at: 'DESC' },
//         skip: skip,
//         take: limit,
//       });

//       // Calculate total pages
//       const totalPages = Math.ceil(total / limit);

//       return {
//         data: documents,
//         total: total,
//         page: page,
//         limit: limit,
//         totalPages: totalPages,
//         hasNextPage: page < totalPages,
//         hasPrevPage: page > 1,
//       };

//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to fetch user documents', { cause: error });
//     }
//   }

//   async createDocument(dto: CreateDocumentDto, bank_id: number) {
//     try {
//       const doc = this.documentRepository.create({
//         title: dto.title,
//         description: dto.description,
//         status: 'pending',
//         user: { id: dto.user_id },
//         bank: { id: bank_id },
//       });

//       const saved = await this.documentRepository.save(doc);
//       const payload = {
//         "title": "Document Request Information",
//         "message": dto.description ?? "",
//         "user_id": dto.user_id ?? ""
//       }
//       this.notificationService.sendNotification(payload)
//       return {
//         message: 'Document request created successfully',
//         data: saved,
//       };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to create document', { cause: error });
//     }
//   }

//   async updateDocument(id: number, file?: Express.Multer.File) {
//     try {
//       const doc = await this.documentRepository.findOne({ where: { id }, relations: ['user', 'bank'] });
//       if (!doc) throw new NotFoundException('Document not found');

//       if (!file) throw new BadRequestException('File is required to update document');

//       // doc.title = dto.title ?? doc.title;
//       // doc.description = dto.description ?? doc.description;
//       doc.file_url = file.filename;
//       doc.status = 'uploaded';

//       const updated = await this.documentRepository.save(doc);
//       return {
//         message: 'Document updated successfully',
//         data: updated,
//       };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to update document', { cause: error });
//     }
//   }

//   async rejectDocument(id: number, reason: string) {
//     try {
//       const doc = await this.documentRepository.findOne({
//         where: { id },
//         relations: ['user'],
//       });
//       if (!doc) throw new NotFoundException('Document not found');

//       doc.status = 'rejected';
//       doc.rejection_reason = reason;

//       const saved = await this.documentRepository.save(doc);

//       await this.notificationService.sendNotification({
//         title: 'Document Rejected',
//         message: `Reason: ${reason}`,
//         user_id: doc.user.id,
//       });

//       return {
//         message: 'Document rejected',
//         data: saved,
//       };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to reject document', { cause: error });
//     }
//   }

//   async acceptDocument(id: number) {
//     try {
//       const doc = await this.documentRepository.findOne({
//         where: { id },
//         relations: ['user'],
//       });
//       if (!doc) throw new NotFoundException('Document not found');

//       doc.status = 'accepted';

//       const saved = await this.documentRepository.save(doc);


//       await this.notificationService.sendNotification({
//         title: 'Document Accepted',
//         message: `Your document "${doc.title}" has been accepted.`,
//         user_id: doc.user.id,
//       });

//       return {
//         message: 'Document accepted',
//         data: saved,
//       };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to accept document', { cause: error });
//     }
//   }

//   async removeDocument(id: number) {
//     try {
//       const doc = await this.documentRepository.findOne({ where: { id } });
//       if (!doc) throw new NotFoundException('Document not found');

//       await this.documentRepository.remove(doc);
//       return { message: 'Document deleted successfully' };
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to delete document', { cause: error });
//     }
//   }

//   async filterByUser(fullName?: string, email?: string, phone?: string) {
//     try {
//       const query = this.documentRepository
//         .createQueryBuilder('doc')
//         .leftJoinAndSelect('doc.user', 'user')
//         .leftJoinAndSelect('doc.bank', 'bank');

//       if (fullName) query.andWhere('user.full_name ILIKE :fullName', { fullName: `%${fullName}%` });
//       if (email) query.andWhere('user.email ILIKE :email', { email: `%${email}%` });
//       if (phone) query.andWhere('user.phone ILIKE :phone', { phone: `%${phone}%` });

//       return await query.orderBy('doc.submitted_at', 'DESC').getMany();
//     } catch (error) {
//       if (error instanceof HttpException) throw error;
//       throw new InternalServerErrorException('Failed to fetch filtered documents', { cause: error });
//     }
//   }

//   async findBanksFromDocumentsByUser(user_id: number): Promise<any> {
//     try {
//       const documents = await this.documentRepository.find({
//         where: { user: { id: user_id } },
//         relations: ['bank'],
//       });

//       const uniqueBanks = Array.from(
//         new Map(documents.map((doc) => [doc?.bank?.id, doc.bank])).values(),
//       );

//       return {
//         message: 'Banks linked with user documents fetched successfully',
//         count: uniqueBanks.length,
//         data: uniqueBanks,
//       };
//     } catch (error) {
//       if (error instanceof NotFoundException) throw error;
//       throw new InternalServerErrorException(
//         'Failed to fetch banks from user documents',
//         { cause: error },
//       );
//     }
//   }

// }


import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentCollection } from './entity/documentcollection.entity';
import { Lead } from 'src/leads/entity/leads.entity';
import { CreateDocumentDto } from './dto/createDocument.dto';
import { UpdateDocumentDto } from './dto/updateDocument.dto';
import { NotificationGateway } from 'src/notification/notification.gateway';
import { NotificationService } from 'src/notification/notification.service';
import { AuthService } from 'src/auth/auth.service';
import { CreateNotificationDto } from 'src/notification/dto/createNotificationDto';
import { User } from 'src/users/entity/user.entity';

@Injectable()
export class DocumentCollectionService {
  constructor(
    @InjectRepository(DocumentCollection)
    private readonly documentRepository: Repository<DocumentCollection>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly notificationService: NotificationService,
    private authService: AuthService
  ) { }

  async getLeadDocumentsRequest(
    lead_id: string,
    bank_id: string = "",
    page: number = 1,
    limit: number = 10,
    status: string = "",
  ) {
    try {
      console.log("Lead ID:", lead_id);
      console.log("In Document Collection");
      console.log("bank_id:", bank_id);
      console.log("status:", status);

      const skip = (page - 1) * limit;

      // Build where condition dynamically
      let whereCondition: any = {
        lead: { id: lead_id }
      };

      // Add bank filter if provided
      if (bank_id !== "") {
        whereCondition.lead.bank = { id: parseInt(bank_id) };
      }

      // Add status filter if provided
      if (status !== "") {
        whereCondition.status = status;
      }

      const [documents, total] = await this.documentRepository.findAndCount({
        where: whereCondition,
        relations: ['lead', 'lead.bank'],
        order: { submitted_at: 'DESC' },
        skip: skip,
        take: limit,
      });

      // Calculate total pages
      const totalPages = Math.ceil(total / limit);

      return {
        data: documents,
        total: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch lead documents', { cause: error });
    }
  }

  async getLeadDocumentsRequestWithQueryBuilderForAdmin(
    lead_id: string,
    bank_id: string = "",
    page: number = 1,
    limit: number = 10,
    status: string = "",
    searchString: string = ""
  ) {
    try {
      console.log("Lead ID:", lead_id);
      console.log("bank_id:", bank_id);
      console.log("status:", status);
      console.log("searchString:", searchString);

      const skip = (page - 1) * limit;

      // Create base query
      const queryBuilder = this.documentRepository
        .createQueryBuilder('doc')
        .leftJoinAndSelect('doc.lead', 'lead')
        .leftJoinAndSelect('lead.bank', 'bank')
        .where('lead.id = :leadId', { leadId: lead_id });

      // Add bank filter conditionally
      if (bank_id !== "") {
        queryBuilder.andWhere('bank.id = :bankId', { bankId: parseInt(bank_id) });
      }

      // Add status filter conditionally
      if (status !== "") {
        queryBuilder.andWhere('doc.status = :status', { status: status });
      }

      // Add search filter for title and description (MySQL case-insensitive)
      if (searchString !== "") {
        queryBuilder.andWhere(
          '(doc.title LIKE :searchString OR doc.description LIKE :searchString)',
          { searchString: `%${searchString}%` }
        );
      }

      // Get total count for pagination
      const total = await queryBuilder.getCount();

      // Get paginated results
      const documents = await queryBuilder
        .orderBy('doc.submitted_at', 'DESC')
        .skip(skip)
        .take(limit)
        .getMany();

      const totalPages = Math.ceil(total / limit);

      return {
        data: documents,
        total: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };

    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch lead documents', { cause: error });
    }
  }

  async getLeadDocumentsRequestWithQueryBuilder(
    lead_id: string,
    bank_id: string = "",
    page: number = 1,
    limit: number = 10,
    status: string = "",
    searchString: string = ""
  ) {
    try {
      console.log("Lead ID:", lead_id);
      console.log("bank_id:", bank_id);
      console.log("status:", status);
      console.log("searchString:", searchString);

      const skip = (page - 1) * limit;

      // Create base query
      const queryBuilder = this.documentRepository
        .createQueryBuilder('doc')
        .leftJoinAndSelect('doc.lead', 'lead')
        .leftJoinAndSelect('lead.bank', 'bank')
        .where('lead.id = :leadId', { leadId: lead_id });

      // Add bank filter conditionally
      if (bank_id !== "") {
        queryBuilder.andWhere('bank.id = :bankId', { bankId: parseInt(bank_id) });
      }

      // Add status filter conditionally
      if (status !== "") {
        queryBuilder.andWhere('doc.status = :status', { status: status });
      }

      // Add search filter for title and description (MySQL case-insensitive)
      if (searchString !== "") {
        queryBuilder.andWhere(
          '(doc.title LIKE :searchString OR doc.description LIKE :searchString)',
          { searchString: `%${searchString}%` }
        );
      }

      // Get total count for pagination
      const total = await queryBuilder.getCount();

      // Get paginated results
      const documents = await queryBuilder
        .orderBy('doc.submitted_at', 'DESC')
        .skip(skip)
        .take(limit)
        .getMany();

      const totalPages = Math.ceil(total / limit);

      return {
        data: documents,
        total: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };

    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch lead documents', { cause: error });
    }
  }

  async createDocument(dto: CreateDocumentDto, lead_id: string) {
    try {
      const lead = await this.leadRepository.findOne({
        where: { id: lead_id },
        relations: ['user', 'bank', 'user.kyc']
      });

      if (!lead) {
        throw new NotFoundException('Lead not found');
      }

      const doc = this.documentRepository.create({
        title: dto.title,
        description: dto.description,
        status: 'pending',
        lead: { id: lead_id },
      });

      const saved = await this.documentRepository.save(doc);
      if (lead?.user?.id) {
        const notification: CreateNotificationDto = {
          "title": "Information Mail",
          "message": "1 new document request is created",
          "user_id": lead?.user?.id
        }
        this.notificationService.sendNotification(notification);
        this.authService.sendGlobalTemplateEmail({ toEmail: lead.user.email, toName: lead.user.kyc?.full_name || "", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })
      }

      return {
        message: 'Document request created successfully',
        data: saved,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to create document', { cause: error });
    }
  }



  async updateDocument(id: string, dto: UpdateDocumentDto) {
    try {
      // Find existing document with relations
      const existingDoc = await this.documentRepository.findOne({
        where: { id },
        relations: ['lead', 'lead.user', 'lead.bank']
      });

      if (!existingDoc) {
        throw new NotFoundException('Document not found');
      }

      // Prepare update data - only allow specific fields to be updated
      const updateData: Partial<DocumentCollection> = {};

      // Only update allowed fields if they are provided in DTO
      if (dto.title !== undefined) {
        updateData.title = dto.title;
      }

      if (dto.description !== undefined) {
        updateData.description = dto.description;
      }

      if (dto.status !== undefined) {
        updateData.status = dto.status;
      }

      if (dto.rejection_reason !== undefined && dto.status == "rejected") {
        updateData.rejection_reason = dto.rejection_reason;
      }

      // Only proceed with update if there are fields to update
      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No valid fields provided for update');
      }

      // Perform the update using TypeORM's update method for better performance
      await this.documentRepository.update(id, updateData);

      // Fetch the updated document with relations
      const updatedDoc = await this.documentRepository.findOne({
        where: { id },
        relations: ['lead', 'lead.user', 'lead.bank']
      });

      // Send notification based on status change
      if (updatedDoc && existingDoc.status !== updatedDoc.status && existingDoc.lead.user) {
        let notificationPayload;

        switch (updatedDoc.status) {
          case 'uploaded':
            notificationPayload = {
              title: 'Document Status Updated',
              message: `Document "${updatedDoc.title}" status has been updated to uploaded.`,
              user_id: existingDoc.lead.user.id
            };
            break;
          case 'approved':
            notificationPayload = {
              title: 'Document Approved',
              message: `Your document "${updatedDoc.title}" has been approved.`,
              user_id: existingDoc.lead.user.id
            };
            break;
          case 'rejected':
            notificationPayload = {
              title: 'Document Rejected',
              message: `Document "${updatedDoc.title}" has been rejected. ${updatedDoc.rejection_reason ? `Reason: ${updatedDoc.rejection_reason}` : ''}`,
              user_id: existingDoc.lead.user.id
            };
            break;
        }

        if (notificationPayload) {
          this.notificationService.sendNotification(notificationPayload);
        }
        this.authService.sendGlobalTemplateEmail({ toEmail: existingDoc?.lead?.user?.email, toName: existingDoc.lead.user.kyc?.full_name || "", variables: { title: "Customer Support", name: "Admin", message: notificationPayload.message }, is_admin: true })
      }

      return {
        message: 'Document updated successfully',
        data: updatedDoc,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update document', { cause: error });
    }
  }

  async updateDocumentFile(id: string, file?: Express.Multer.File) {
    try {
      const doc = await this.documentRepository.findOne({
        where: { id },
        relations: ['lead', 'lead.user', 'lead.bank','lead.user.kyc']
      });
      if (!doc) throw new NotFoundException('Document not found');

      if (!file) throw new BadRequestException('File is required to update document');

      doc.file_url = file.filename;
      doc.status = 'uploaded';

      const updated = await this.documentRepository.save(doc);
      const user = await this.userRepository.findOne({where:{bank:{id:doc.lead.bank.id},role:"institute"}})
      if(user)
      {
      const notification: CreateNotificationDto = {
        "title": "Information Mail",
        "message": "User uploaded new file in document request ",
        "user_id": user.id
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: user.email, toName: doc.lead.user?.kyc?.full_name || "", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })
    }
      return {
        message: 'Document updated successfully',
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update document', { cause: error });
    }
  }

  async rejectDocument(id: string, reason: string) {
    try {
      const doc = await this.documentRepository.findOne({
        where: { id },
        relations: ['lead', 'lead.user'],
      });
      if (!doc) throw new NotFoundException('Document not found');

      doc.status = 'rejected';
      doc.rejection_reason = reason;

      const saved = await this.documentRepository.save(doc);

      // Send notification to user associated with the lead
      if (doc.lead?.user) {
        // await this.notificationService.sendNotification({
        //   title: 'Document Rejected',
        //   message: `Reason: ${reason}`,
        //   user_id: doc.lead.user.id,
        // });
       const notification: CreateNotificationDto = {
        "title": 'Document Rejected',
        "message": `Reason: ${reason}`,
        "user_id": doc.lead.user.id
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: doc.lead.user.email, toName: doc.lead.user?.kyc?.full_name || "", variables: { title: "Customer Support", name: doc.lead.user?.kyc?.full_name || "", message: notification.message }, is_admin: true })
      }

      return {
        message: 'Document rejected',
        data: saved,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to reject document', { cause: error });
    }
  }

  async acceptDocument(id: string) {
    try {
      const doc = await this.documentRepository.findOne({
        where: { id },
        relations: ['lead', 'lead.user', 'lead.user.kyc'],
      });
      if (!doc) throw new NotFoundException('Document not found');

      doc.status = 'accepted';

      const saved = await this.documentRepository.save(doc);

      // Send notification to user associated with the lead
      if (doc.lead?.user) {
        // await this.notificationService.sendNotification({
        //   title: 'Document Accepted',
        //   message: `Your document "${doc.title}" has been accepted.`,
        //   user_id: doc.lead.user.id,
        // });

        const notification: CreateNotificationDto = {
        "title": 'Document Accepted',
        "message": `Your document "${doc.title}" has been accepted.`,
        "user_id": doc.lead.user.id
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: doc.lead.user.email, toName: doc.lead.user?.kyc?.full_name || "", variables: { title: "Customer Support", name: doc.lead.user?.kyc?.full_name  || "", message: notification.message }, is_admin: true })
      }

      return {
        message: 'Document accepted',
        data: saved,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to accept document', { cause: error });
    }
  }

  async removeDocument(id: string) {
    try {
      const doc = await this.documentRepository.findOne({ where: { id } });
      if (!doc) throw new NotFoundException('Document not found');

      await this.documentRepository.remove(doc);
      return { message: 'Document deleted successfully' };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete document', { cause: error });
    }
  }

  async filterByUser(fullName?: string, email?: string, phone?: string) {
    try {
      const query = this.documentRepository
        .createQueryBuilder('doc')
        .leftJoinAndSelect('doc.lead', 'lead')
        .leftJoinAndSelect('lead.user', 'user')
        .leftJoinAndSelect('lead.bank', 'bank');

      if (fullName) query.andWhere('user.full_name ILIKE :fullName', { fullName: `%${fullName}%` });
      if (email) query.andWhere('user.email ILIKE :email', { email: `%${email}%` });
      if (phone) query.andWhere('user.phone ILIKE :phone', { phone: `%${phone}%` });

      return await query.orderBy('doc.submitted_at', 'DESC').getMany();
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch filtered documents', { cause: error });
    }
  }

  // async findBanksFromDocumentsByUser(user_id: number): Promise<any> {
  //   try {
  //     const documents = await this.documentRepository.find({
  //       where: { user: { id: user_id } },
  //       relations: ['bank'],
  //     });

  //     const uniqueBanks = Array.from(
  //       new Map(documents.map((doc) => [doc?.bank?.id, doc.bank])).values(),
  //     );

  //     return {
  //       message: 'Banks linked with user documents fetched successfully',
  //       count: uniqueBanks.length,
  //       data: uniqueBanks,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException(
  //       'Failed to fetch banks from user documents',
  //       { cause: error },
  //     );
  //   }
  // }

  // New method to get documents by user through their leads
  async getDocumentsByUser(user_id: string, page: number = 1, limit: number = 10) {
    try {
      const skip = (page - 1) * limit;

      const [documents, total] = await this.documentRepository.findAndCount({
        where: { lead: { user: { id: user_id } } },
        relations: ['lead', 'lead.bank'],
        order: { submitted_at: 'DESC' },
        skip: skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        data: documents,
        total: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch user documents through leads', { cause: error });
    }
  }
}
