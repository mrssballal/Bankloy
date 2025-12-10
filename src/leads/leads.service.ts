// import { Injectable } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { CreateLeadDto } from './dtos/createLeadDto';
// import { Lead } from './entity/leads.entity';

// @Injectable()
// export class LeadsService {

//      constructor(
//     @InjectRepository(Lead)
//     private readonly leadRepo: Repository<Lead>,
//   ) {}

//   async create(dto: CreateLeadDto): Promise<Lead> {
//     const lead = this.leadRepo.create(dto);
//     return this.leadRepo.save(lead);
//   }

//   async findAll(bank_id?: string): Promise<Lead[]> {
//     if (bank_id) {
//       return this.leadRepo.find({
//         where: { bank_id },
//         order: { created_at: 'DESC' },
//       });
//     }
//     return this.leadRepo.find({
//       order: { created_at: 'DESC' },
//     });
//   }
// }
import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Raw, Repository } from 'typeorm';
import { CreateLeadDto } from './dtos/createLeadDto';
import { Lead } from './entity/leads.entity';
import { User } from 'src/users/entity/user.entity';
import { FindLeadsQueryDto } from './dtos/findleadQueryDto';
// import PDFDocument from 'pdfkit';
const PDFDocument = require('pdfkit');
import * as ExcelJS from 'exceljs';
import { AuthService } from 'src/auth/auth.service';
import { NotificationService } from 'src/notification/notification.service';
import { CreateNotificationDto } from 'src/notification/dto/createNotificationDto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private notificationService: NotificationService,
    private authService: AuthService
  ) { }

  // async create(dto: CreateLeadDto, user_id: number): Promise<any> {
  //   try {
  //     const lead = this.leadRepo.create({
  //       ...dto,
  //       bank: { id: dto.bank_id },
  //       user: { id: user_id },
  //     });
  //     console.log(lead)
  //     const saved = await this.leadRepo.save(lead);
  //     return {
  //       message: 'Lead created successfully',
  //       data: saved,
  //     };
  //   } catch (error) {
  //     throw new InternalServerErrorException('Failed to create lead', {
  //       cause: error,
  //     });
  //   }
  // }

  async create(dto: CreateLeadDto, user_id: string): Promise<any> {
    try {
      const leadData: any = {
        ...dto,
        bank: { id: dto.bank_id },
        user: { id: user_id },
      };

      switch (dto.product_type.toLowerCase()) {
        case 'cards':
          if (dto.product_sub_type?.toLowerCase() === 'credit card') {
            leadData.creditCard = { id: dto.product_id };
          } else if (dto.product_sub_type?.toLowerCase() === 'debit card') {
            leadData.debitCard = { id: dto.product_id };
          }
          break;

        case 'loans':
          leadData.loan = { id: dto.product_id };
          break;

        case 'deposits':
          if (dto.product_sub_type?.toLowerCase() === 'business account' || dto.product_sub_type?.toLowerCase() === 'personal account') {
            leadData.businessAccountInfo = { id: dto.product_id };
          } else {
            leadData.depositRate = { id: dto.product_id };
          }
          break;

        default:
          throw new BadRequestException(`Invalid product_type: ${dto.product_type}. Valid types are: Cards, Loans, Deposits`);
      }

      const lead = this.leadRepo.create(leadData);
      console.log(lead);

      const saved = await this.leadRepo.save(lead);

      const notification: CreateNotificationDto = {
        "title": "Information Mail",
        "message": "1 new application is created",
        "user_id": "e9f51b78-6c5e-4dff-a624-6c5e3faa1f17"
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: "supriya.b@mindstack.in", toName: "supriya", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })

      const user = await this.userRepository.findOne({ where: { bank: { id: dto.bank_id }, role: "institute" } })
      if (user) {
        const notification1: CreateNotificationDto = {
          "title": "Information Mail",
          "message": "1 new application is created",
          "user_id": user.id
        }
        this.notificationService.sendNotification(notification);
        this.authService.sendGlobalTemplateEmail({ toEmail: user.email, toName: user.kyc?.full_name || "", variables: { title: "Customer Support", name: "Admin", message: notification1.message }, is_admin: true })
      }

      return {
        message: 'Lead created successfully',
        data: saved,
      };
    } catch (error) {
      console.log(error)
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create lead', {
        cause: error,
      });
    }
  }

  async createLead(dto: CreateLeadDto, user_id: string, agent_id: string): Promise<any> {
    try {
      // Verify that the user is referred by this agent
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['referredBy']
      });

      if (!user) {
        throw new BadRequestException(`User with id ${user_id} not found`);
      }

      if (!user.referredBy || user.referredBy.id !== agent_id) {
        throw new BadRequestException(
          `User ${user_id} is not referred by agent ${agent_id}. Lead creation denied.`
        );
      }

      const leadData: any = {
        ...dto,
        bank: { id: dto.bank_id },
        user: { id: user_id },
      };

      switch (dto.product_type.toLowerCase()) {
        case 'cards':
          if (dto.product_sub_type?.toLowerCase() === 'credit card') {
            leadData.creditCard = { id: dto.product_id };
          } else if (dto.product_sub_type?.toLowerCase() === 'cebit card') {
            leadData.debitCard = { id: dto.product_id };
          }
          break;

        case 'loans':
          leadData.loan = { id: dto.product_id };
          break;

        case 'deposits':
          if (dto.product_sub_type?.toLowerCase() === 'business account' ||
            dto.product_sub_type?.toLowerCase() === 'personal account') {
            leadData.businessAccountInfo = { id: dto.product_id };
          } else {
            leadData.depositRate = { id: dto.product_id };
          }
          break;

        default:
          throw new BadRequestException(
            `Invalid product_type: ${dto.product_type}. Valid types are: Cards, Loans, Deposits`
          );
      }

      const lead = this.leadRepo.create(leadData);
      console.log(lead);

      const saved = await this.leadRepo.save(lead);

      // const notification: CreateNotificationDto = {
      //   "title": "Information Mail",
      //   "message": "1 new application is created",
      //   "user_id": 5
      // }
      // this.notificationService.sendNotification(notification);
      // this.authService.sendGlobalTemplateEmail({
      //   toEmail: "supriya.b@mindstack.in",
      //   toName: "supriya",
      //   variables: { title: "Customer Support", name: "Admin", message: notification.message },
      //   is_admin: true
      // });

      // const bankUser = await this.userRepository.findOne({
      //   where: { bank: { id: dto.bank_id }, role: "institute" }
      // });

      // if (bankUser) {
      //   const notification1: CreateNotificationDto = {
      //     "title": "Information Mail",
      //     "message": "1 new application is created",
      //     "user_id": bankUser.id
      //   }
      //   this.notificationService.sendNotification(notification1);
      //   this.authService.sendGlobalTemplateEmail({
      //     toEmail: bankUser.email,
      //     toName: bankUser.kyc?.full_name || "",
      //     variables: { title: "Customer Support", name: "Admin", message: notification1.message },
      //     is_admin: true
      //   });
      // }

      return {
        message: 'Lead created successfully',
        data: saved,
      };
    } catch (error) {
      console.log(error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create lead', {
        cause: error,
      });
    }
  }


  // async findOne(id: string, product_type?: string, product_sub_type?: string): Promise<any> {
  //   try {
  //     const lead_id = parseInt(id);
  //     const baseRelations = {
  //       bank: true,
  //       // user: true,
  //     };

  //     let productRelations = {};

  //     if (product_type) {
  //       switch (product_type.toLowerCase()) {
  //         case 'cards':
  //           if (product_sub_type?.toLowerCase() == "credit card")
  //             productRelations = {
  //               creditCard: true,
  //             };
  //           else if (product_sub_type?.toLowerCase() == "debit card")
  //             productRelations = {
  //               debitCard: true,
  //             };
  //           break;

  //         case 'loans':
  //           productRelations = {
  //             loan: true,
  //           };
  //           break;

  //         case 'deposits':
  //           if (product_sub_type?.toLowerCase() == "fixed deposit")
  //             productRelations = {
  //               depositRate: true,
  //             };
  //           else if (product_sub_type?.toLowerCase() == "business account" || product_sub_type?.toLowerCase() == "personal account")
  //             productRelations = {
  //               businessAccountInfo: true,
  //             };
  //           break;
  //       }
  //     }
  //     const relations = { ...baseRelations, ...productRelations };
  //     console.log(relations)

  //     const lead = await this.leadRepo.findOne({
  //       where: { id: lead_id },
  //       relations,
  //     });

  //     console.log(lead)
  //     if (!lead) {
  //       throw new NotFoundException(`Lead with ID ${id} not found`);
  //     }

  //     return {
  //       message: 'Lead retrieved successfully',
  //       data: lead,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to retrieve lead', {
  //       cause: error,
  //     });
  //   }
  // }
  async findOne(id: string, product_type?: string, product_sub_type?: string): Promise<any> {
  try {
    console.log(id,product_type,product_sub_type)
    const lead_id = id;
    const baseRelations = ['bank'];

    let productRelations: string[] = [];

    if (product_type) {
      switch (product_type.toLowerCase()) {
        case 'cards':
          if (product_sub_type?.toLowerCase() == "credit card")
            productRelations = ['creditCard'];
          else if (product_sub_type?.toLowerCase() == "debit card")
            productRelations = ['debitCard'];
          break;

        case 'loans':
          productRelations = ['loan'];
          break;

        case 'deposits':
          if (product_sub_type?.toLowerCase() == "fixed deposit")
            productRelations = ['depositRate'];
          else if (product_sub_type?.toLowerCase() == "business account" || product_sub_type?.toLowerCase() == "personal account")
            productRelations = ['businessAccountInfo'];
          break;
      }
    }

    const relations = [...baseRelations, ...productRelations];
    console.log(relations);

    const lead = await this.leadRepo.findOne({
      where: { id: lead_id },
      relations,
    });

    console.log(lead);
    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    return {
      message: 'Lead retrieved successfully',
      data: lead,
    };
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw error;
    }
    throw new InternalServerErrorException('Failed to retrieve lead', {
      cause: error,
    });
  }
}


  async updateLead(id: string, dto: Partial<CreateLeadDto>): Promise<any> {
    try {
      const lead = await this.leadRepo.findOne({ where: { id } });
      if (!lead) {
        throw new NotFoundException('Lead not found');
      }

      Object.assign(lead, dto);

      const updated = await this.leadRepo.save(lead);

      return {
        message: 'Lead updated successfully',
        data: updated,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to update lead', {
        cause: error,
      });
    }
  }

  // async findAll(bank_id: number, role: string): Promise<any> {
  //   try {
  //     let leads: Lead[];
  //     if (bank_id) {
  //       leads = await this.leadRepo.find({
  //         where: { bank: { id: bank_id } },
  //         order: { created_at: 'DESC' },
  //         relations: ['bank', 'user']
  //       });
  //       const updatedLeads = leads.map((ele) => {
  //         return {
  //           ...ele,
  //           phone: ele.user?.phone?.slice(0, 4).padEnd(10, '*')
  //         }
  //       })
  //       return {
  //         message: 'Leads fetched successfully for the bank',
  //         count: updatedLeads.length,
  //         data: updatedLeads,
  //       };
  //     }

  //     leads = await this.leadRepo.find({
  //       order: { created_at: 'DESC' },
  //       relations: ['bank', 'user']
  //     });

  //     return {
  //       message: 'All leads fetched successfully',
  //       count: leads.length,
  //       data: leads,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch leads', {
  //       cause: error,
  //     });
  //   }
  // }

  async findByBank(bank_id: string): Promise<any> {
    try {
      const leads = await this.leadRepo.find({
        where: { bank: { id: bank_id } },
        order: { created_at: 'DESC' },
        relations: ['bank', 'user'],
      });

      const updatedLeads = leads.map((ele) => {
        return {
          ...ele,
          phone: ele.user?.phone?.slice(0, 4).padEnd(10, '*'),
        };
      });

      return {
        message: 'Leads fetched successfully for the bank',
        count: updatedLeads.length,
        data: updatedLeads,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch leads for bank', {
        cause: error,
      });
    }
  }

  // async findAllForAdmin(): Promise<any> {
  //   try {
  //     const leads = await this.leadRepo.find({
  //       order: { created_at: 'DESC' },
  //       relations: ['bank', 'user'],
  //     });

  //     return {
  //       message: 'All leads fetched successfully',
  //       count: leads.length,
  //       data: leads,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch leads for admin', {
  //       cause: error,
  //     });
  //   }
  // }

  // async findAllForAdmin(query: FindLeadsQueryDto): Promise<any> {
  //   try {
  //     const queryBuilder = this.leadRepo
  //       .createQueryBuilder('lead')
  //       .leftJoinAndSelect('lead.bank', 'bank')
  //       .leftJoinAndSelect('lead.user', 'user')
  //       .leftJoinAndSelect('user.kyc', 'kyc')
  //       .orderBy('lead.created_at', 'DESC');

  //     // Apply case-insensitive product filter
  //     if (query.product) {
  //       queryBuilder.andWhere('LOWER(lead.product_type) = LOWER(:product)', {
  //         product: query.product
  //       });
  //     }

  //     // Apply case-insensitive sub_product filter  
  //     if (query.sub_product) {
  //       queryBuilder.andWhere('LOWER(lead.product_sub_type) = LOWER(:sub_product)', {
  //         sub_product: query.sub_product
  //       });
  //     }

  //     // Apply case-insensitive status filter
  //     if (query.status) {
  //       queryBuilder.andWhere('LOWER(lead.status) = LOWER(:status)', {
  //         status: query.status
  //       });
  //     }

  //     // Apply case-insensitive search string filter for email and name
  //     if (query.searchString) {
  //       const lowerSearchString = query.searchString.toLowerCase();
  //       queryBuilder.andWhere(
  //         new Brackets(qb => {
  //           qb.where('LOWER(user.email) LIKE :searchString', {
  //             searchString: `%${lowerSearchString}%`
  //           })
  //             .orWhere('LOWER(kyc.full_name) LIKE :searchString', {
  //               searchString: `%${lowerSearchString}%`
  //             });
  //         })
  //       );
  //     }

  //     const leads = await queryBuilder.getMany();

  //     return {
  //       message: 'All leads fetched successfully',
  //       count: leads.length,
  //       data: leads,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch leads for admin', {
  //       cause: error,
  //     });
  //   }
  // }

  async findAllForAdmin(query: FindLeadsQueryDto, bankId: string): Promise<any> {
    try {
      const page = query.page || 1;
      const limit = query.limit || 10;
      const skip = (page - 1) * limit;

      const queryBuilder = this.leadRepo
        .createQueryBuilder('lead')
        .leftJoinAndSelect('lead.bank', 'bank')
        .leftJoinAndSelect('lead.user', 'user')
        .leftJoinAndSelect('user.kyc', 'kyc')
        .orderBy('lead.created_at', 'DESC');

      if (bankId) {
        queryBuilder.andWhere('bank.id = :bankId', {
          bankId: bankId
        });
      }

      if (query.product) {
        queryBuilder.andWhere('LOWER(lead.product_type) = LOWER(:product)', {
          product: query.product
        });
      }

      if (query.sub_product) {
        queryBuilder.andWhere('LOWER(lead.product_sub_type) = LOWER(:sub_product)', {
          sub_product: query.sub_product
        });
      }

      if (query.status) {
        queryBuilder.andWhere('LOWER(lead.status) = LOWER(:status)', {
          status: query.status
        });
      }

      if (query.searchString) {
        const lowerSearchString = query.searchString.toLowerCase();
        queryBuilder.andWhere(
          new Brackets(qb => {
            qb.where('LOWER(user.email) LIKE :searchString', {
              searchString: `%${lowerSearchString}%`
            })
              .orWhere('LOWER(kyc.full_name) LIKE :searchString', {
                searchString: `%${lowerSearchString}%`
              });
          })
        );
      }

      queryBuilder.skip(skip).take(limit);

      const [leads, totalCount] = await queryBuilder.getManyAndCount();

      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'All leads fetched successfully',
        data: leads,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage,
          hasPreviousPage,
          count: leads.length
        }
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch leads for admin', {
        cause: error,
      });
    }
  }





  // async findByUser(user_id: number, bank_id: string = "", product_type: string = ""): Promise<any> {
  //   try {
  //     let leads: any;
  //     if (bank_id == "") {
  //       leads = await this.leadRepo.find({
  //         where: {
  //           user: { id: user_id },
  //           ...(product_type && { product_type: product_type })
  //         },
  //         order: { created_at: 'DESC' },
  //         relations: ['bank'],
  //       });
  //     }
  //     else {
  //       leads = await this.leadRepo.find({
  //         where: {
  //           user: { id: user_id }, bank: { id: parseInt(bank_id) },
  //           ...(product_type && { product_type: product_type })
  //         },
  //         order: { created_at: 'DESC' },
  //         relations: ['bank'],
  //       });
  //     }
  //     return {
  //       message: 'User leads fetched successfully',
  //       count: leads.length,
  //       data: leads,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch leads for user', {
  //       cause: error,
  //     });
  //   }
  // }

  async findByUser(
    user_id: string,
    status: string = "",
    product_type: string = "",
    product_sub_type: string = "",
    page: number = 1,
    limit: number = 10
  ): Promise<any> {
    try {
      const whereConditions: any = {
        user: { id: user_id },
        ...(product_type && { product_type: product_type }),
        ...(product_sub_type && { product_sub_type: product_sub_type }),
        ...(status && { status: status })
      };

      // Calculate offset for pagination
      const skip = (page - 1) * limit;

      // Use findAndCount to get both data and total count
      const [leads, total] = await this.leadRepo.findAndCount({
        where: whereConditions,
        order: { created_at: 'DESC' },
        relations: ['bank'],
        skip: skip,
        take: limit
      });

      // Calculate total pages
      const totalPages = Math.ceil(total / limit);

      return {
        message: 'User leads fetched successfully',
        count: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        data: leads,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch leads for user', {
        cause: error,
      });
    }
  }


  async findByAgent(
    user_id: string,
    status: string = "",
    product_type: string = "",
    product_sub_type: string = "",
    page: number = 1,
    limit: number = 10,
    agent_id: number
  ): Promise<any> {
    try {
      const whereConditions: any = {
        user: { referredBy: { id: agent_id }, id: user_id },
        ...(product_type && { product_type: product_type }),
        ...(product_sub_type && { product_sub_type: product_sub_type }),
        ...(status && { status: status })
      };

      // Calculate offset for pagination
      const skip = (page - 1) * limit;

      // Use findAndCount to get both data and total count
      const [leads, total] = await this.leadRepo.findAndCount({
        where: whereConditions,
        order: { created_at: 'DESC' },
        relations: ['bank'],
        skip: skip,
        take: limit
      });

      // Calculate total pages
      const totalPages = Math.ceil(total / limit);

      return {
        message: 'User leads fetched successfully',
        count: total,
        page: page,
        limit: limit,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        data: leads,
      };
    } catch (error) {
      console.log(error)
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch leads for user', {
        cause: error,
      });
    }
  }
  // async findByUser(user_id: number, status: string = "", product_type: string = ""): Promise<any> {
  //   try {
  //     const queryBuilder = this.leadRepo.createQueryBuilder('lead')
  //       .where('lead.user = :userId', { userId: user_id })
  //       .leftJoinAndSelect('lead.bank', 'bank')
  //       .orderBy('lead.created_at', 'DESC');

  //     // Add case-insensitive product_type filter
  //     if (product_type) {
  //       queryBuilder.andWhere('LOWER(lead.product_type) = LOWER(:productType)', { 
  //         productType: product_type 
  //       });
  //     }

  //     // Add status filter
  //     if (status) {
  //       queryBuilder.andWhere('lead.status = :status', { status });
  //     }

  //     const leads = await queryBuilder.getMany();

  //     return {
  //       message: 'User leads fetched successfully',
  //       count: leads.length,
  //       data: leads,
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch leads for user', {
  //       cause: error,
  //     });
  //   }
  // }


  async findBanksByUser(user_id: string): Promise<any> {
    try {
      const leads = await this.leadRepo.find({
        where: { user: { id: user_id } },
        relations: ['bank'],
      });

      const uniqueBanks = Array.from(
        new Map(leads.map((lead) => [lead.bank.id, lead.bank])).values()
      );

      return {
        message: 'Banks linked with user fetched successfully',
        count: uniqueBanks.length,
        data: uniqueBanks,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        'Failed to fetch banks for user',
        { cause: error },
      );
    }
  }

  // async updateLeadStatus(leadId: number, status: string): Promise<any> {
  //   try {
  //     const baseRelations = ["user", "user.kyc", "user.referredBy"];

  //     let lead = await this.leadRepo.findOne({
  //       where: { id: leadId },
  //       relations: baseRelations,
  //     });

  //     if (!lead) throw new NotFoundException("Lead not found");

  //     let productRelation = "";
  //     switch (lead.product_type) {
  //       case "credit_card":
  //         productRelation = "creditCard";
  //         break;
  //       case "debit_card":
  //         productRelation = "debitCard";
  //         break;
  //       case "loan":
  //         productRelation = "loan";
  //         break;
  //       case "deposit":
  //         productRelation = "depositRate";
  //         break;
  //       case "business_account":
  //         productRelation = "businessAccountInfo";
  //         break;
  //     }

  //     if (productRelation) {
  //       // Load lead again with relevant product relation
  //       lead = await this.leadRepo.findOne({
  //         where: { id: leadId },
  //         relations: [...baseRelations, productRelation],
  //       });
  //     }
  //     // const lead = await this.leadRepo.findOne({ where: { id: leadId }, relations: ["user", "user.kyc","user.referredBy"] });
  //     if (!lead) {
  //       throw new NotFoundException(`Lead with ID ${leadId} not found`);
  //     }
  //     if (!["document_pending", "approved", "rejected", "processing"].includes(status)) {
  //       throw new BadRequestException("Status is not valid choose from " + ["document_pending", "approved", "rejected", "processing"])
  //     }

  //     lead.status = status;
  //     if (status == "approved" && lead.user?.referred_reward_status == "pending" && lead.user.referredBy && lead.user.referredBy.role == "user") {
  //       lead.user.referred_reward_status = "approved"
  //       lead.user.referredBy.referred_amount = lead.user.referredBy.referred_amount + 2
  //     }

  //     if (status == "approved" && lead.commissionGranted == false && lead.user && lead.user.referredBy && lead.user.referredBy.role == "agent") {
  //       const agent = lead.user.referredBy;
  //       const isPartTime = agent.agent_user_type === "part_time";
  //       let product:any;

  //       // Get the related product entity dynamically
  //       switch (lead.product_type) {
  //         case "Loans":
  //           product = lead.loan;
  //           break;
  //         case "Deposits":
  //           if(lead.product_sub_type=="Fixed Deposit")
  //           {
  //               product = lead.depositRate;
  //           }
  //           else if(lead.product_sub_type=="Business Account")
  //           {
  //               product = lead.businessAccountInfo;
  //           }
  //           else{
  //               product = lead.businessAccountInfo;
  //           }
  //           break;
  //         case "Cards":
  //           if(lead.product_sub_type=="Credit Card")
  //           {
  //             product = lead.creditCard;
  //           }
  //           else
  //           {
  //             product = lead.debitCard;
  //           }
  //           break;
  //       }

  //       let commissionAmount = 0;
  //       if (product && product.commission) {
  //         const {
  //           commission,
  //           commission_type,
  //           commission_part_time,
  //           commission_type_part_time,
  //         } = product.commission;

  //         if (isPartTime) {
  //           if (commission_type_part_time === "percent") {
  //             commissionAmount = (lead.amount * commission_part_time) / 100;
  //           } else {
  //             commissionAmount = commission_part_time;
  //           }
  //         } else {
  //           if (commission_type === "percent") {
  //             commissionAmount = (lead.amount * commission) / 100;
  //           } else {
  //             commissionAmount = commission;
  //           }
  //         }
  //       }

  //       // Update lead and agent
  //       lead.commission_amount = commissionAmount;
  //       lead.commissionGranted = true;

  //       switch (lead.product_type) {
  //         case "loan":
  //           agent.comission_for_loans =
  //             (agent.comission_for_loans || 0) + commissionAmount;
  //           break;
  //         case "savings":
  //         case "deposit":
  //           agent.comission_for_savings =
  //             (agent.comission_for_savings || 0) + commissionAmount;
  //           break;
  //         case "credit_card":
  //         case "debit_card":
  //           agent.comission_cards =
  //             (agent.comission_cards || 0) + commissionAmount;
  //           break;
  //         case "insurance":
  //           agent.comission_insurance =
  //             (agent.comission_insurance || 0) + commissionAmount;
  //           break;
  //         default:
  //           break;
  //       }
  //       lead.commissionGranted = true
  //     }

  //     const updated = await this.leadRepo.save(lead);
  //     if (lead?.user?.id) {
  //       const notification: CreateNotificationDto = {
  //         "title": "Information Mail",
  //         "message": "Application status updated",
  //         "user_id": lead.user.id
  //       }
  //       this.notificationService.sendNotification(notification);
  //       this.authService.sendGlobalTemplateEmail({ toEmail: lead.user.email, toName: lead.user.kyc?.full_name || "", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })
  //     }

  //     return {
  //       message: 'Lead status updated successfully',
  //       data: updated,
  //     };
  //   } catch (error) {
  //     console.log(error)
  //     if (error instanceof HttpException) throw error;
  //     throw new InternalServerErrorException('Failed to update lead status', {
  //       cause: error,
  //     });
  //   }
  // }

  async updateLeadStatus(leadId: string, status: string, amount :number): Promise<any> {
    try {
      const baseRelations = ["user", "user.kyc", "user.referredBy"];

      let lead = await this.leadRepo.findOne({
        where: { id: leadId },
        relations: baseRelations,
      });

      if (!lead) throw new NotFoundException("Lead not found");

      // Determine product relation based on product_type and product_sub_type
      let productRelation = "";
      const productType = lead.product_type?.toLowerCase();
      const productSubType = lead.product_sub_type?.toLowerCase();

      switch (productType) {
        case 'cards':
          if (productSubType === 'credit card') {
            productRelation = "creditCard";
          } else if (productSubType === 'debit card') {
            productRelation = "debitCard";
          }
          break;

        case 'loans':
          productRelation = "loan";
          break;

        case 'deposits':
          if (productSubType === 'business account' || productSubType === 'personal account') {
            productRelation = "businessAccountInfo";
          } else {
            productRelation = "depositRate";
          }
          break;

        default:
          throw new BadRequestException(
            `Invalid product_type: ${lead.product_type}. Valid types are: Cards, Loans, Deposits`
          );
      }

      // Load lead again with relevant product relation
      if (productRelation) {
        lead = await this.leadRepo.findOne({
          where: { id: leadId },
          relations: [...baseRelations, productRelation],
        });
      }

      if (!lead) {
        throw new NotFoundException(`Lead with ID ${leadId} not found`);
      }

      if (!["document_pending", "approved", "rejected", "processing"].includes(status)) {
        throw new BadRequestException("Status is not valid choose from " + ["document_pending", "approved", "rejected", "processing"])
      }

      lead.status = status;
      if(amount)
      {
          lead.amount = amount
      }

      // Handle user referral rewards
      if (status == "approved" && lead.user?.referred_reward_status == "pending" && lead.user.referredBy && lead.user.referredBy.role == "user") {
        lead.user.referred_reward_status = "approved"
        lead.user.referredBy.referred_amount = lead.user.referredBy.referred_amount + 2
      }

      // Handle agent commission
      if (status == "approved" && lead.commissionGranted == false && lead.user && lead.user.referredBy && lead.user.referredBy.role == "agent") {
        const agent = lead.user.referredBy;
        const isPartTime = agent.agent_user_type === "part_time";
        let product: any;

        // Get the related product entity based on product_type and product_sub_type
        switch (productType) {
          case 'cards':
            if (productSubType === 'credit card') {
              product = lead.creditCard;
            } else if (productSubType === 'debit card') {
              product = lead.debitCard;
            }
            break;

          case 'loans':
            product = lead.loan;
            break;

          case 'deposits':
            if (productSubType === 'business account' || productSubType === 'personal account') {
              product = lead.businessAccountInfo;
            } else {
              product = lead.depositRate;
            }
            break;
        }

        let commissionAmount = 0;
        if (product && product.commission) {
          const {
            commission,
            commission_type,
            commission_part_time,
            commission_type_part_time,
          } = product.commission;

          if (isPartTime) {
            if (commission_type_part_time === "percent") {
              commissionAmount = (lead.amount * commission_part_time) / 100;
            } else {
              commissionAmount = commission_part_time;
            }
          } else {
            if (commission_type === "percent") {
              commissionAmount = (lead.amount * commission) / 100;
            } else {
              commissionAmount = commission;
            }
          }
        }

        // Update lead commission
        lead.commission_amount = commissionAmount;
        lead.commissionGranted = true;
        lead.user.referredBy.referred_amount = lead.user.referredBy.referred_amount + commissionAmount;

        // Update agent commission based on product type
        switch (productType) {
          case "loans":
            agent.comission_for_loans = (agent.comission_for_loans || 0) + commissionAmount;
            break;

          case "deposits":
            agent.comission_for_savings = (agent.comission_for_savings || 0) + commissionAmount;
            break;

          case "cards":
            agent.comission_cards = (agent.comission_cards || 0) + commissionAmount;
            break;

          default:
            break;
        }
      }

      const updated = await this.leadRepo.save(lead);

      if (lead?.user?.id) {
        const notification: CreateNotificationDto = {
          "title": "Information Mail",
          "message": "Application status updated",
          "user_id": lead.user.id
        }
        this.notificationService.sendNotification(notification);
        this.authService.sendGlobalTemplateEmail({
          toEmail: lead.user.email,
          toName: lead.user.kyc?.full_name || "",
          variables: {
            title: "Customer Support",
            name: "Admin",
            message: notification.message
          },
          is_admin: true
        })
      }

      return {
        message: 'Lead status updated successfully',
        data: updated,
      };
    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update lead status', {
        cause: error,
      });
    }
  }

  // async getLeadKpis(bank_id?: number): Promise<any> {
  //   try {
  //     const thirtyDaysAgo = new Date();
  //     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  //     const whereClause = {
  //       created_at: Raw((alias) => `${alias} >= :date`, { date: thirtyDaysAgo }),
  //       ...(bank_id ? { bank: { id: bank_id } } : {}),
  //     };

  //     const [loansApproved, loansApplied, depositsApproved, depositsApplied] = await Promise.all([
  //       this.leadRepo.count({ where: { ...whereClause, product_type: 'loan', status: "approved" } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: 'loan', status: "approved" } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: 'deposit', status: "approved" } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: 'deposit', status: "approved" } }),
  //     ]);

  //     return {
  //       message: 'Lead KPIs fetched successfully',
  //       data: {
  //         loans: {
  //           approved: loansApproved,
  //           applied: loansApplied,
  //         },
  //         deposits: {
  //           approved: depositsApproved,
  //           applied: depositsApplied,
  //         },
  //       },
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch lead KPIs', {
  //       cause: error,
  //     });
  //   }
  // }

  // async getLeadKpis(bank_id: string): Promise<any> {
  //   try {
  //     const thirtyDaysAgo = new Date();
  //     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  //     const whereClause = {
  //       created_at: Raw((alias) => `${alias} >= :date`, { date: thirtyDaysAgo }),
  //     };

  //     // Define all product types
  //     const productTypes = ['Loans', 'Deposits', 'Cards', 'Insurance'];

  //     // Create promises for lead KPIs (approved and pending counts)
  //     const kpiPromises = productTypes.flatMap(productType => [
  //       this.leadRepo.count({ where: { ...whereClause, product_type: productType, status: 'approved' } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: productType, status: 'document_pending' } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: productType, status: 'rejected' } }),
  //       this.leadRepo.count({ where: { ...whereClause, product_type: productType, status: 'processing' } }),
  //     ]);

  //     // Define user types
  //     const userTypes = ['user', 'agent', 'institute', 'admin'];

  //     // Create promises for user counts
  //     const userCountPromises = userTypes.map(type =>
  //       this.userRepository.count({ where: { role: type } })
  //     );

  //     // Execute all promises in parallel
  //     const [kpiResults, userCounts] = await Promise.all([
  //       Promise.all(kpiPromises),
  //       Promise.all(userCountPromises)
  //     ]);

  //     const leadsData = {};
  //     let totalApproved = 0, totalRejected = 0, totalProcessing = 0, totalDocumentPending = 0;

  //     productTypes.forEach((productType, index) => {
  //       leadsData[productType] = {
  //         approved: kpiResults[index * 4],
  //         document_pending: kpiResults[index * 4 + 1],
  //         rejected: kpiResults[index * 4 + 2],
  //         processing: kpiResults[index * 4 + 3]
  //       };
  //       totalApproved += kpiResults[index * 4];
  //       totalDocumentPending += kpiResults[index * 4 + 1];
  //       totalRejected += kpiResults[index * 4 + 2];
  //       totalProcessing += kpiResults[index * 4 + 3];
  //     });

  //     const usersData = {};
  //     userTypes.forEach((type, index) => {
  //       usersData[type] = userCounts[index];
  //     });

  //     return {
  //       message: 'Lead KPIs and user counts fetched successfully',
  //       data: {
  //         leads: leadsData,
  //         users: usersData,
  //         totalData: {
  //           totalApproved,
  //           totalDocumentPending,
  //           totalProcessing,
  //           totalRejected,
  //           totalLead: totalApproved + totalDocumentPending + totalProcessing + totalRejected
  //         }
  //       },
  //     };
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new InternalServerErrorException('Failed to fetch lead KPIs and user counts', {
  //       cause: error,
  //     });
  //   }
  // }

  async getLeadKpis(bank_id: string): Promise<any> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Define all product types
      const productTypes = ['Loans', 'Deposits', 'Cards', 'Insurance'];

      // Helper function to build count query with conditional bank filter
      const buildCountQuery = (productType: string, status: string) => {
        let query = this.leadRepo
          .createQueryBuilder('lead')
          .where('lead.created_at >= :date', { date: thirtyDaysAgo })
          .andWhere('lead.product_type = :productType', { productType })
          .andWhere('lead.status = :status', { status });

        // Conditionally add bank filter using relation
        if (bank_id) {
          query = query
            .leftJoin('lead.bank', 'bank')
            .andWhere('bank.id = :bankId', { bankId: bank_id });
        }

        return query.getCount();
      };

      // Create promises for lead KPIs
      const kpiPromises = productTypes.flatMap(productType => [
        buildCountQuery(productType, 'approved'),
        buildCountQuery(productType, 'document_pending'),
        buildCountQuery(productType, 'rejected'),
        buildCountQuery(productType, 'processing'),
      ]);

      // Define user types
      const userTypes = ['user', 'agent', 'institute', 'admin'];

      // Create promises for user counts (users don't need bank filtering)
      const userCountPromises = userTypes.map(type =>
        this.userRepository.count({ where: { role: type } })
      );

      // Execute all promises in parallel
      const [kpiResults, userCounts] = await Promise.all([
        Promise.all(kpiPromises),
        Promise.all(userCountPromises)
      ]);

      const leadsData = {};
      let totalApproved = 0, totalRejected = 0, totalProcessing = 0, totalDocumentPending = 0;

      productTypes.forEach((productType, index) => {
        leadsData[productType] = {
          approved: kpiResults[index * 4],
          document_pending: kpiResults[index * 4 + 1],
          rejected: kpiResults[index * 4 + 2],
          processing: kpiResults[index * 4 + 3]
        };
        totalApproved += kpiResults[index * 4];
        totalDocumentPending += kpiResults[index * 4 + 1];
        totalRejected += kpiResults[index * 4 + 2];
        totalProcessing += kpiResults[index * 4 + 3];
      });

      const usersData = {};
      userTypes.forEach((type, index) => {
        usersData[type] = userCounts[index];
      });

      return {
        message: 'Lead KPIs and user counts fetched successfully',
        data: {
          leads: leadsData,
          users: usersData,
          totalData: {
            totalApproved,
            totalDocumentPending,
            totalProcessing,
            totalRejected,
            totalLead: totalApproved + totalDocumentPending + totalProcessing + totalRejected
          }
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Failed to fetch lead KPIs and user counts', {
        cause: error,
      });
    }
  }



  // async getSubtypesKpis(productType: string, kpiUnit: string): Promise<any> {
  //   try {
  //     const validProductTypes = ['Loans', 'Deposits', 'Cards', 'Insurance'];
  //     const validKpiUnits = ['processing', 'pending', 'approved', 'rejected'];

  //     if (!validProductTypes.includes(productType)) {
  //       throw new BadRequestException('Invalid product type');
  //     }

  //     if (!validKpiUnits.includes(kpiUnit)) {
  //       throw new BadRequestException('Invalid KPI unit');
  //     }

  //     const subtypesData = await this.leadRepo
  //       .createQueryBuilder('lead')
  //       .select('lead.product_sub_type', 'subtype')
  //       .addSelect('COUNT(*)', 'count')
  //       .where('lead.product_type = :productType', { productType })
  //       .andWhere('lead.status = :status', { status: kpiUnit })
  //       .groupBy('lead.product_sub_type')
  //       .orderBy('count', 'DESC')
  //       .getRawMany();

  //     const subtypesKpis = subtypesData.map(item => ({
  //       subtype: item.subtype || 'Unknown',
  //       count: parseInt(item.count, 10)
  //     }));

  //     const totalCount = subtypesKpis.reduce((sum, item) => sum + item.count, 0);

  //     return {
  //       message: 'Subtypes KPIs fetched successfully',
  //       data: {
  //         product_type: productType,
  //         kpi_unit: kpiUnit,
  //         subtypes: subtypesKpis,
  //         total_count: totalCount,
  //         total_subtypes: subtypesKpis.length
  //       }
  //     };

  //   } catch (error) {
  //     if (error instanceof BadRequestException || error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     console.log(error)
  //     throw new InternalServerErrorException('Failed to fetch subtypes KPIs', {
  //       cause: error,
  //     });
  //   }
  // }

  async getSubtypesKpis(productType: string, kpiUnit: string, bank_id: string): Promise<any> {
    try {
      const validProductTypes = ['Loans', 'Deposits', 'Cards', 'Insurance'];
      const validKpiUnits = ['processing', 'document_pending', 'approved', 'rejected'];

      if (!validProductTypes.includes(productType)) {
        throw new BadRequestException('Invalid product type');
      }

      if (!validKpiUnits.includes(kpiUnit)) {
        throw new BadRequestException('Invalid KPI unit');
      }

      // Define all possible subtypes for each product type
      const subtypesMap = {
        'Loans': ['Home Loan', 'Auto Loan', 'Personal Loan', 'Business Loan', 'Education Loan', 'Environmental Loan', 'Credit Facilities'],
        'Deposits': ['Fixed Deposit', 'Personal Account', 'Business Account'],
        'Cards': ['Credit Card', 'Debit Card'],
        'Insurance': ['Life Insurance', 'Health Insurance', 'Vehicle Insurance']
      };

      // Get the actual data from database
      let subtypesData: any;
      if (bank_id) {
        subtypesData = await this.leadRepo
          .createQueryBuilder('lead')
          .leftJoin('lead.bank', 'bank')
          .select('lead.product_sub_type', 'subtype')
          .addSelect('COUNT(*)', 'count')
          .where('lead.product_type = :productType', { productType })
          .andWhere('lead.status = :status', { status: kpiUnit })
          .andWhere('bank.id = :bankId', { bankId: bank_id })
          .groupBy('lead.product_sub_type')
          .orderBy('count', 'DESC')
          .getRawMany();
      }
      else {
        subtypesData = await this.leadRepo
          .createQueryBuilder('lead')
          .select('lead.product_sub_type', 'subtype')
          .addSelect('COUNT(*)', 'count')
          .where('lead.product_type = :productType', { productType })
          .andWhere('lead.status = :status', { status: kpiUnit })
          .groupBy('lead.product_sub_type')
          .orderBy('count', 'DESC')
          .getRawMany();
      }


      const dbResultsMap = new Map();
      subtypesData.forEach(item => {
        if (item.subtype) {
          dbResultsMap.set(item.subtype, parseInt(item.count, 10));
        }
      });

      // Get all possible subtypes for the product type
      const allSubtypes = subtypesMap[productType] || [];

      // Build the complete subtypes array with counts from DB or 0
      const subtypesKpis = allSubtypes.map(subtype => ({
        subtype,
        count: dbResultsMap.get(subtype) || 0
      }));
      const totalCount = subtypesKpis.reduce((sum, item) => sum + item.count, 0);

      // Calculate percentage for each subtype
      subtypesKpis.forEach(item => {
        item.percentage = totalCount > 0 ? (item.count / totalCount * 100) : 0;
      });

      // Sort by count in descending order
      subtypesKpis.sort((a, b) => b.count - a.count);


      return {
        message: 'Subtypes KPIs fetched successfully',
        data: {
          product_type: productType,
          kpi_unit: kpiUnit,
          subtypes: subtypesKpis,
          total_count: totalCount,
          total_subtypes: subtypesKpis.length
        }
      };

    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      console.log(error);
      throw new InternalServerErrorException('Failed to fetch subtypes KPIs', {
        cause: error,
      });
    }
  }

  // async getMonthlyLeadsKpis(year: number): Promise<any> {
  //   try {
  //     // Add validation for year parameter
  //     if (!year || isNaN(year)) {
  //       throw new BadRequestException('Year parameter is required and must be a valid number');
  //     }

  //     const currentYear = new Date().getFullYear();
  //     if (year < currentYear - 5 || year > currentYear + 1) {
  //       throw new BadRequestException('Invalid year. Please provide a valid year.');
  //     }

  //     console.log('Year parameter received:', year, typeof year);

  //     // Use backticks around table name and fix the query
  //     const rawQuery = `
  //     SELECT 
  //       MONTH(\`created_at\`) as \`month\`,
  //       \`status\`,
  //       COUNT(*) as \`count\`
  //     FROM \`lead\` 
  //     WHERE YEAR(\`created_at\`) = ?
  //       AND \`status\` IN ('pending', 'approved')
  //     GROUP BY MONTH(\`created_at\`), \`status\`
  //     ORDER BY \`month\` ASC
  //   `;

  //     const monthlyData = await this.leadRepo.query(rawQuery, [year]);

  //     console.log('Raw monthly data:', monthlyData);

  //     const monthNames = [
  //       'January', 'February', 'March', 'April', 'May', 'June',
  //       'July', 'August', 'September', 'October', 'November', 'December'
  //     ];

  //     const monthlyKpis = monthNames.map((monthName, index) => ({
  //       month: index + 1,
  //       month_name: monthName,
  //       pending: 0,
  //       approved: 0,
  //       total: 0
  //     }));

  //     monthlyData.forEach(item => {
  //       const monthIndex = parseInt(item.month) - 1;
  //       const count = parseInt(item.count);

  //       if (monthIndex >= 0 && monthIndex < 12 && count > 0) {
  //         monthlyKpis[monthIndex][item.status] = count;
  //         monthlyKpis[monthIndex].total += count;
  //       }
  //     });

  //     const yearlyTotals = monthlyKpis.reduce(
  //       (acc, month) => ({
  //         pending: acc.pending + month.pending,
  //         approved: acc.approved + month.approved,
  //         total: acc.total + month.total
  //       }),
  //       { pending: 0, approved: 0, total: 0 }
  //     );

  //     return {
  //       message: `Monthly leads KPIs for year ${year} fetched successfully`,
  //       data: {
  //         year,
  //         monthly_data: monthlyKpis,
  //         yearly_totals: yearlyTotals
  //       }
  //     };

  //   } catch (error) {
  //     console.error('Error details:', error);
  //     if (error instanceof BadRequestException || error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch monthly leads KPIs', {
  //       cause: error,
  //     });
  //   }
  // }

  async getMonthlyLeadsKpis(year: number, bank_id: string): Promise<any> {
    try {
      // Add validation for year parameter
      if (!year || isNaN(year)) {
        throw new BadRequestException('Year parameter is required and must be a valid number');
      }
      const currentYear = new Date().getFullYear();
      if (year < currentYear - 5 || year > currentYear + 1) {
        throw new BadRequestException('Invalid year. Please provide a valid year.');
      }
      console.log('Year parameter received:', year, typeof year);
      let rawQuery: any;

      // Modified query to get all leads count and approved leads count
      if (bank_id) {
        rawQuery = `
  SELECT 
    MONTH(l.\`created_at\`) as \`month\`,
    COUNT(*) as \`total_count\`,
    COUNT(CASE WHEN l.\`status\` = 'approved' THEN 1 END) as \`approved_count\`
  FROM \`lead\` l
  INNER JOIN \`bank\` b ON l.\`bank_id\` = b.\`id\`
  WHERE YEAR(l.\`created_at\`) = ?
    AND b.\`id\` = ?
  GROUP BY MONTH(l.\`created_at\`)
  ORDER BY \`month\` ASC
`;
      }
      else {
        rawQuery = `
        SELECT 
          MONTH(\`created_at\`) as \`month\`,
          COUNT(*) as \`total_count\`,
          COUNT(CASE WHEN \`status\` = 'approved' THEN 1 END) as \`approved_count\`
        FROM \`lead\` 
        WHERE YEAR(\`created_at\`) = ?
        GROUP BY MONTH(\`created_at\`)
        ORDER BY \`month\` ASC
      `;
      }

      const monthlyData = await this.leadRepo.query(rawQuery, [year, bank_id]);
      console.log('Raw monthly data:', monthlyData);

      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];

      // Initialize monthly KPIs with new structure
      const monthlyKpis = monthNames.map((monthName, index) => ({
        month: index + 1,
        month_name: monthName,
        approved: 0,
        total: 0
      }));

      // Process the data
      monthlyData.forEach(item => {
        const monthIndex = parseInt(item.month) - 1;
        const totalCount = parseInt(item.total_count);
        const approvedCount = parseInt(item.approved_count);

        if (monthIndex >= 0 && monthIndex < 12) {
          monthlyKpis[monthIndex].total = totalCount;
          monthlyKpis[monthIndex].approved = approvedCount;
        }
      });

      // Calculate yearly totals
      const yearlyTotals = monthlyKpis.reduce(
        (acc, month) => ({
          approved: acc.approved + month.approved,
          total: acc.total + month.total
        }),
        { approved: 0, total: 0 }
      );

      return {
        message: `Monthly leads KPIs for year ${year} fetched successfully`,
        data: {
          year,
          monthly_data: monthlyKpis,
          yearly_totals: yearlyTotals
        }
      };
    } catch (error) {
      console.error('Error details:', error);
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch monthly leads KPIs', {
        cause: error,
      });
    }
  }


  async generateLeadsReport(query: FindLeadsQueryDto): Promise<StreamableFile> {
    try {
      // Your existing query builder code...
      const queryBuilder = this.leadRepo
        .createQueryBuilder('lead')
        .leftJoinAndSelect('lead.bank', 'bank')
        .leftJoinAndSelect('lead.user', 'user')
        .leftJoinAndSelect('user.kyc', 'kyc')
        .orderBy('lead.created_at', 'DESC');

      // Apply all your filters...
      if (query.product) {
        queryBuilder.andWhere('LOWER(lead.product_type) = LOWER(:product)', {
          product: query.product
        });
      }

      if (query.sub_product) {
        queryBuilder.andWhere('LOWER(lead.product_sub_type) = LOWER(:sub_product)', {
          sub_product: query.sub_product
        });
      }

      if (query.status) {
        queryBuilder.andWhere('LOWER(lead.status) = LOWER(:status)', {
          status: query.status
        });
      }

      if (query.searchString) {
        const lowerSearchString = query.searchString.toLowerCase();
        queryBuilder.andWhere(
          new Brackets(qb => {
            qb.where('LOWER(user.email) LIKE :searchString', {
              searchString: `%${lowerSearchString}%`
            })
              .orWhere('LOWER(kyc.full_name) LIKE :searchString', {
                searchString: `%${lowerSearchString}%`
              });
          })
        );
      }

      const leads = await queryBuilder.getMany();

      // Generate PDF buffer
      const pdfBuffer = await this.createPDFBuffer(leads, query);

      // Return as StreamableFile
      return new StreamableFile(pdfBuffer, {
        type: 'application/pdf',
        disposition: 'attachment; filename="leads-report.pdf"',
      });

    } catch (error) {
      console.log(error)
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to generate leads report', {
        cause: error,
      });
    }
  }

  private async createPDFBuffer(leads: any[], filters: FindLeadsQueryDto): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          margin: 50,
          size: 'A4',
          layout: 'landscape'
        });

        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => {
          chunks.push(chunk);
        });

        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(chunks);
          resolve(pdfBuffer);
        });

        doc.on('error', (error) => {
          reject(error);
        });

        // Add content
        this.addReportHeader(doc, filters, leads.length);
        this.addTableHeaders(doc);
        this.addLeadsData(doc, leads);

        doc.end();

      } catch (error) {
        reject(error);
      }
    });
  }

  private addReportHeader(doc: any, filters: FindLeadsQueryDto, totalCount: number): void {
    // Title
    doc.fontSize(18)
      .fillColor('#2c3e50')
      .text('Leads Report', 50, 50);

    // Generation date
    doc.fontSize(10)
      .fillColor('#7f8c8d')
      .text(`Generated on: ${new Date().toLocaleString()}`, 50, 80);

    // Applied filters
    let y = 100;
    doc.fontSize(12)
      .fillColor('#2c3e50')
      .text('Applied Filters:', 50, y);

    y += 20;
    doc.fontSize(10).fillColor('#000');

    if (filters.product) {
      doc.text(`Product: ${filters.product}`, 50, y);
      y += 15;
    }

    if (filters.sub_product) {
      doc.text(`Sub Product: ${filters.sub_product}`, 50, y);
      y += 15;
    }

    if (filters.status) {
      doc.text(`Status: ${filters.status}`, 50, y);
      y += 15;
    }

    if (filters.searchString) {
      doc.text(`Search: ${filters.searchString}`, 50, y);
      y += 15;
    }

    // Total count
    doc.fontSize(12)
      .fillColor('#27ae60')
      .text(`Total Records: ${totalCount}`, 50, y + 10);
  }

  private addTableHeaders(doc: any): void {
    const startY = 200;
    const rowHeight = 25;

    // Header background
    doc.rect(50, startY, 742, rowHeight)
      .fillAndStroke('#34495e', '#2c3e50');

    // Header text
    doc.fontSize(9)
      .fillColor('#ffffff');

    const headers = [
      { text: 'Name', x: 55, width: 120 },
      { text: 'Email', x: 175, width: 150 },
      { text: 'Product', x: 325, width: 80 },
      { text: 'Sub Product', x: 405, width: 80 },
      { text: 'Status', x: 485, width: 70 },
      { text: 'Bank', x: 555, width: 100 },
      { text: 'Created Date', x: 655, width: 100 }
    ];

    headers.forEach(header => {
      doc.text(header.text, header.x, startY + 8, {
        width: header.width,
        ellipsis: true
      });
    });
  }

  private addLeadsData(doc: any, leads: any[]): void {
    let currentY = 225;
    const rowHeight = 20;
    const pageHeight = doc.page.height;
    const bottomMargin = 50;

    doc.fontSize(8).fillColor('#000');

    leads.forEach((lead, index) => {
      // Check if we need a new page
      if (currentY + rowHeight > pageHeight - bottomMargin) {
        doc.addPage({ layout: 'landscape' });
        this.addTableHeaders(doc);
        currentY = 225;
      }

      // Alternate row colors
      const bgColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff';
      doc.rect(50, currentY, 742, rowHeight)
        .fill(bgColor);

      // Row data
      const rowData = [
        { text: lead.user?.kyc?.full_name || 'N/A', x: 55, width: 120 },
        { text: lead.user?.email || 'N/A', x: 175, width: 150 },
        { text: lead.product_type || 'N/A', x: 325, width: 80 },
        { text: lead.product_sub_type || 'N/A', x: 405, width: 80 },
        { text: lead.status || 'N/A', x: 485, width: 70 },
        { text: lead?.bank?.bank_name || 'N/A', x: 555, width: 100 },
        { text: this.formatDate(lead.created_at), x: 655, width: 100 }
      ];

      doc.fillColor('#000');
      rowData.forEach(cell => {
        doc.text(cell.text, cell.x, currentY + 6, {
          width: cell.width,
          ellipsis: true
        });
      });

      currentY += rowHeight;
    });
  }

  private formatDate(date: string | Date): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  async generateExcelLeadsReport(query: FindLeadsQueryDto): Promise<StreamableFile> {
    try {
      // Your existing query builder code...
      const queryBuilder = this.leadRepo
        .createQueryBuilder('lead')
        .leftJoinAndSelect('lead.bank', 'bank')
        .leftJoinAndSelect('lead.user', 'user')
        .leftJoinAndSelect('user.kyc', 'kyc')
        .orderBy('lead.created_at', 'DESC');

      // Apply all your filters...
      if (query.product) {
        queryBuilder.andWhere('LOWER(lead.product_type) = LOWER(:product)', {
          product: query.product
        });
      }

      if (query.sub_product) {
        queryBuilder.andWhere('LOWER(lead.product_sub_type) = LOWER(:sub_product)', {
          sub_product: query.sub_product
        });
      }

      if (query.status) {
        queryBuilder.andWhere('LOWER(lead.status) = LOWER(:status)', {
          status: query.status
        });
      }

      if (query.searchString) {
        const lowerSearchString = query.searchString.toLowerCase();
        queryBuilder.andWhere(
          new Brackets(qb => {
            qb.where('LOWER(user.email) LIKE :searchString', {
              searchString: `%${lowerSearchString}%`
            })
              .orWhere('LOWER(kyc.full_name) LIKE :searchString', {
                searchString: `%${lowerSearchString}%`
              });
          })
        );
      }

      const leads = await queryBuilder.getMany();

      // Generate Excel buffer
      const excelBuffer = await this.createExcelBuffer(leads, query);

      // Return as StreamableFile
      return new StreamableFile(excelBuffer, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        disposition: 'attachment; filename="leads-report.xlsx"',
      });

    } catch (error) {
      console.log(error)
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to generate leads report', {
        cause: error,
      });
    }
  }

  private async createExcelBuffer(leads: any[], filters: FindLeadsQueryDto): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Leads Report');

    let currentRow = 1;

    // Add report title
    worksheet.mergeCells(`A${currentRow}:G${currentRow}`);
    const titleCell = worksheet.getCell(`A${currentRow}`);
    titleCell.value = 'Leads Report';
    titleCell.font = { bold: true, size: 18, color: { argb: '2C3E50' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
    currentRow += 2; // Add spacing after title

    // Add metadata
    const totalRecordsCell = worksheet.getCell(`A${currentRow}`);
    totalRecordsCell.value = `Total Records: ${leads.length}`;
    totalRecordsCell.font = { bold: true, size: 12, color: { argb: '27AE60' } };
    currentRow++;

    const generatedOnCell = worksheet.getCell(`A${currentRow}`);
    generatedOnCell.value = `Generated on: ${new Date().toLocaleString()}`;
    generatedOnCell.font = { size: 10, color: { argb: '7F8C8D' } };
    currentRow += 2; // Add spacing

    // Add filter information if any filters are applied
    const hasFilters = Object.keys(filters).some(key =>
      filters[key] && key !== 'page' && key !== 'limit'
    );

    if (hasFilters) {
      const filtersHeaderCell = worksheet.getCell(`A${currentRow}`);
      filtersHeaderCell.value = 'Applied Filters:';
      filtersHeaderCell.font = { bold: true, size: 12, color: { argb: '2C3E50' } };
      currentRow++;

      if (filters.product) {
        const filterCell = worksheet.getCell(`A${currentRow}`);
        filterCell.value = `• Product: ${filters.product}`;
        filterCell.font = { size: 10, color: { argb: '34495E' } };
        currentRow++;
      }
      if (filters.sub_product) {
        const filterCell = worksheet.getCell(`A${currentRow}`);
        filterCell.value = `• Sub Product: ${filters.sub_product}`;
        filterCell.font = { size: 10, color: { argb: '34495E' } };
        currentRow++;
      }
      if (filters.status) {
        const filterCell = worksheet.getCell(`A${currentRow}`);
        filterCell.value = `• Status: ${filters.status}`;
        filterCell.font = { size: 10, color: { argb: '34495E' } };
        currentRow++;
      }
      if (filters.searchString) {
        const filterCell = worksheet.getCell(`A${currentRow}`);
        filterCell.value = `• Search: ${filters.searchString}`;
        filterCell.font = { size: 10, color: { argb: '34495E' } };
        currentRow++;
      }
      currentRow += 2; // Add spacing after filters
    }

    // Define data headers
    const headers = ['Name', 'Email', 'Product', 'Sub Product', 'Status', 'Bank', 'Created Date'];
    const columnWidths = [25, 35, 15, 18, 15, 20, 18];

    // Set column widths
    columnWidths.forEach((width, index) => {
      worksheet.getColumn(index + 1).width = width;
    });

    // Add data headers
    const headerRow = worksheet.getRow(currentRow);
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true, size: 12, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '3498DB' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'medium', color: { argb: '2980B9' } },
        left: { style: 'medium', color: { argb: '2980B9' } },
        bottom: { style: 'medium', color: { argb: '2980B9' } },
        right: { style: 'medium', color: { argb: '2980B9' } }
      };
    });
    headerRow.height = 30;
    currentRow++;

    // Add data rows
    leads.forEach((lead, index) => {
      const dataRow = worksheet.getRow(currentRow);

      const rowData = [
        lead.user?.kyc?.full_name || 'N/A',
        lead.user?.email || 'N/A',
        lead.product_type || 'N/A',
        lead.product_sub_type || 'N/A',
        lead.status || 'N/A',
        lead?.bank?.bank_name || 'N/A',
        this.formatDate(lead.created_at)
      ];

      rowData.forEach((data, cellIndex) => {
        const cell = dataRow.getCell(cellIndex + 1);
        cell.value = data;
        cell.font = { size: 11 };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };

        // Alternate row colors
        if (index % 2 === 0) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'F8F9FA' }
          };
        }

        // Add borders
        cell.border = {
          top: { style: 'thin', color: { argb: 'BDC3C7' } },
          left: { style: 'thin', color: { argb: 'BDC3C7' } },
          bottom: { style: 'thin', color: { argb: 'BDC3C7' } },
          right: { style: 'thin', color: { argb: 'BDC3C7' } }
        };

        // Special formatting for status column
        if (cellIndex === 4) { // Status column
          switch (data.toLowerCase()) {
            case 'approved':
              cell.font = { size: 11, color: { argb: '27AE60' }, bold: true };
              break;
            case 'processing':
              cell.font = { size: 11, color: { argb: 'F39C12' }, bold: true };
              break;
            case 'document_pending':
              cell.font = { size: 11, color: { argb: 'E74C3C' }, bold: true };
              break;
          }
        }
      });

      dataRow.height = 25;
      currentRow++;
    });

    // Add summary section at the bottom
    currentRow += 2;
    const summaryHeaderCell = worksheet.getCell(`A${currentRow}`);
    summaryHeaderCell.value = 'Report Summary';
    summaryHeaderCell.font = { bold: true, size: 14, color: { argb: '2C3E50' } };
    currentRow++;

    // Status breakdown
    const statusCounts = leads.reduce((acc, lead) => {
      const status = lead.status || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    Object.entries(statusCounts).forEach(([status, count]) => {
      const summaryCell = worksheet.getCell(`A${currentRow}`);
      summaryCell.value = `${status}: ${count} leads`;
      summaryCell.font = { size: 10, color: { argb: '34495E' } };
      currentRow++;
    });

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer as unknown as Buffer;
  }
  async softDelete(id: string): Promise<{ message: string }> {
    const lead = await this.leadRepo.findOne({ where: { id } });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    await this.leadRepo.softDelete(id);

    return {
      message: 'Lead deleted successfully'
    };
  }
}
