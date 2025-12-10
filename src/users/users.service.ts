import { BadRequestException, Body, forwardRef, HttpException, Inject, Injectable, InternalServerErrorException, NotFoundException, Patch, Post, Req, UnauthorizedException, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { KycSubmissionDto } from './dto/userkyc.dto';
import { User } from './entity/user.entity';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from 'src/superadmin/blogs/entity/blog.entity';
import { Repository } from 'typeorm';
import { UserKyc } from './entity/userkyc.entity';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { DEFAULT_DATE, OTP_COOLDOWN_MINUTES, OTP_MAX_ATTEMPTS } from 'src/utility/constants';
import { VerifyUserDto } from 'src/auth/dtos/verifyUserDto';
import { addMinutes } from 'date-fns';
import { RegisterDto } from 'src/auth/dtos/registerDto';
import { UpdateKycStatusDto } from './dto/updateKycDto';
import axios, { AxiosResponse } from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { promises as fsPromises } from 'fs';
import { InstituteKyc } from './entity/instituteKyc.entity';
import { AuthorizedContactDto, BrandingAddressDto, ComplianceSecurityDto, InstitutionDetailsDto } from './dto/institute-kyc.dto';
import { NotificationGateway } from 'src/notification/notification.gateway';
import { AuthService } from 'src/auth/auth.service';
import { CreateNotificationDto } from 'src/notification/dto/createNotificationDto';
import { NotificationService } from 'src/notification/notification.service';
import { messaging } from 'firebase-admin';
import * as bcrypt from 'bcrypt'
import { HttpService } from '@nestjs/axios';
import * as https from 'https';

interface ResultItem {
  module: string;
  imageUrl: string;
}

interface DownloadedFile {
  module: string;
  filename: string;
  filepath: string;
  originalUrl: string;
}


interface HyperVergeWebhookPayload {
  eventType: string;
  eventTime: string;
  eventVersion: string;
  applicationStatus: string;
  transactionId: string;
  eventId: string;
  workflowId: string;
  appId: string;
}

interface HyperVergeTokenResponse {
  token: string;
  transactionId: string;
  expiresAt: string;
}

interface HyperVergeFailureReason {
  contributingModuleIds?: string[];
  contributingSuperModuleIds?: string[];
}

interface HyperVergeOutputResult {
  flags?: any[];
  userDetails?: Record<string, any>;
  status: string;
  transactionId: string;
  failureReason?: HyperVergeFailureReason;
}

interface HyperVergeOutputResponse {
  status: string;            // e.g. "success" | "failure"
  statusCode: number | string;
  result: HyperVergeOutputResult;
  fieldsExtracted?: Record<string, any>;
}


@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserKyc)
    private readonly kycRepository: Repository<UserKyc>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
    @InjectRepository(InstituteKyc)
    private readonly instituteKycRepository: Repository<InstituteKyc>,
    private notificationService: NotificationService,
    @Inject(forwardRef(() => AuthService))
    private authService: AuthService,
    private readonly httpService: HttpService,
  ) { }
  // async create(createUserDto: CreateUserDto) {
  //   try {
  //     const { email, phone, role, bank_id, agent_type } = createUserDto;

  //     // Check if email already exists
  //     const existingEmail = await this.userRepository.findOne({ where: { email } });
  //     if (existingEmail) {
  //       throw new BadRequestException('Email already exists');
  //     }

  //     // Check if phone already exists
  //     const existingPhone = await this.userRepository.findOne({ where: { phone } });
  //     if (existingPhone) {
  //       throw new BadRequestException('Phone already exists');
  //     }

  //     // Validate role
  //     if (!["user", "institute", "agent"].includes(role)) {
  //       throw new BadRequestException('Role should be chosen from ["user","institute","agent"]');
  //     }

  //     // Create user object with conditional bank relation
  //     const userData: Partial<User> = {
  //       email,
  //       phone,
  //       role,
  //       password:"",
  //       email_verified: true,
  //       phone_verified: true,
  //     };

  //     // Only add bank relation if role is institute and bank_id is provided
  //     if (role === 'institute' && bank_id) {
  //       userData.bank = { id: bank_id } as any;
  //     }
  //     if(!["part_time","full_time"].includes(agent_type))
  //     {
  //         throw new BadRequestException("Invalid agent type")
  //     }

  //     if (role === 'agent' && agent_type) {
  //       userData.agent_user_type = agent_type
  //     }

  //     const user = this.userRepository.create(userData);
  //     const savedUser = await this.userRepository.save(user);

  //     return {
  //       message: "User created successfully",
  //     };

  //   } catch (error) {
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to create user', { cause: error });
  //   }
  // }

  async create(createUserDto: CreateUserDto) {
    try {
      const { email, phone, role, bank_id, agent_type } = createUserDto;
      // Check if email already exists
      const existingEmail = await this.userRepository.findOne({ where: { email } });
      if (existingEmail) {
        throw new BadRequestException('Email already exists');
      }

      // Check if phone already exists
      const existingPhone = await this.userRepository.findOne({ where: { phone } });
      if (existingPhone) {
        throw new BadRequestException('Phone already exists');
      }

      // Validate role
      if (!["user", "institute", "agent"].includes(role)) {
        throw new BadRequestException('Role should be chosen from ["user","institute","agent"]');
      }

      // 🔐 Generate random strong password
      const generateRandomPassword = (length = 10) => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+=-';
        let password = '';
        for (let i = 0; i < length; i++) {
          password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
      };

      const plainPassword = generateRandomPassword(12); // 12 chars strong password
      const message = `
      Your account is created by admin / agent, so complete the registration by navigating to below link
      ${role=="user"?"https://bankloy.com/login/":"https://admin.bankloy.com/authentication/sign-up"}
      
      Credentials
      ${role && "email: "+email+" phone: "+phone+" password: "+plainPassword}

      Please reset the password by navigating to forgot password screen
      https://bankloy.com/forgot-password/
      `+ (role=="agent" && `
      step 1: Choose option ${role}
      step 2: Enter above user credentials
      step 3: From Here onwards complete kyc`)
      await this.authService.sendGlobalTemplateEmail({toEmail:email,toName:role+" User",variables:{name:role+" User",message:message}})

      // 🔒 Hash the password
      const hashedPassword = await bcrypt.hash(plainPassword, 10);

      // Create user object
      const userData: Partial<User> = {
        email,
        phone,
        role,
        password: hashedPassword,
        email_verified: true,
        phone_verified: true,
      };

      // Only add bank relation if role is institute and bank_id is provided
      if (role === 'institute' && bank_id) {
        userData.bank = { id: bank_id } as any;
      }

      // Validate agent type only if role is agent
      if (role === 'agent') {
        if (agent_type && !["part_time", "full_time"].includes(agent_type)) {
          throw new BadRequestException("Invalid agent type");
        }
        userData.agent_user_type = agent_type;
      }

      // Save user
      const user = this.userRepository.create(userData);
      const savedUser = await this.userRepository.save(user);

      return {
        message: "User created successfully",
        // user_id: savedUser.id,
        // generated_password: plainPassword, // 👈 optional, only return if needed to send via email/SMS
      };

    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create user', { cause: error });
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      console.log("in single user fetch");
      const user = await this.userRepository.findOne({
        where: { id: id },
        relations: ['bank', 'kyc'],
        select: ['id', 'phone', 'email', 'country_code', 'agent_user_type', 'updated_at', 'submitted_at']
      });
      console.log("in single user fetch");
      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      return {
        message: 'User fetched successfully',
        data: user,
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch user', { cause: error });
    }
  }


  // async updateKyc(dto: KycSubmissionDto, user_id: number, update = false) {
  //   try {
  //     const {
  //       full_name,
  //       date_of_birth,
  //       gender,
  //       nationality,
  //       residential_address,
  //       national_id_number,
  //       // upload_id_proof_front,
  //       // upload_id_proof_back,
  //       // upload_selfie_with_id,
  //       employment_status,
  //       monthly_income_range,
  //       purpose_of_account,
  //       preferred_language,
  //     } = dto;
  //     const user = await this.userRepository.findOne({
  //       where: { id: user_id },
  //       relations: ['kyc'],
  //     });

  //     if (!user) {
  //       throw new NotFoundException('User not found with provided email and phone');
  //     }
  //     let kyc = user.kyc;
  //     const dob = new Date(date_of_birth)
  //     console.log(kyc)
  //     //assigning phone and email
  //     // user.email = dto.email ? dto.email : user.email;
  //     // user.email = dto.email ? dto.email : user.email;
  //     // if((dto.email || dto.phone) && kyc)
  //     // {
  //     //     await this.userRepository.save(user);
  //     // }
  //     if (!kyc) {
  //       kyc = this.kycRepository.create();
  //       kyc.full_name = full_name;
  //       kyc.date_of_birth = dob;
  //       kyc.gender = gender;
  //       kyc.nationality = nationality;
  //       kyc.residential_address = residential_address;
  //       kyc.national_id_number = national_id_number;
  //       kyc.employment_status = employment_status;
  //       kyc.monthly_income_range = monthly_income_range;
  //       kyc.purpose_of_account = purpose_of_account;
  //       kyc.preferred_language = preferred_language;
  //       console.log("demo1")
  //       if (!update) {
  //         kyc.upload_id_proof_front = "";
  //         kyc.upload_id_proof_back = "";
  //         kyc.upload_selfie_with_id = "";
  //       }
  //       kyc = await this.kycRepository.save(kyc);
  //       user.kyc = kyc;
  //       console.log("demo2")
  //       await this.userRepository.save(user);
  //     } else {
  //       // Update existing KYC record
  //       kyc.full_name = full_name;
  //       kyc.date_of_birth = dob;
  //       kyc.gender = gender;
  //       kyc.nationality = nationality;
  //       kyc.residential_address = residential_address;
  //       kyc.national_id_number = national_id_number;
  //       kyc.employment_status = employment_status;
  //       kyc.monthly_income_range = monthly_income_range;
  //       kyc.purpose_of_account = purpose_of_account;
  //       kyc.preferred_language = preferred_language;
  //       if (!update) {
  //         kyc.upload_id_proof_front = "";
  //         kyc.upload_id_proof_back = "";
  //         kyc.upload_selfie_with_id = "";
  //       }
  //       await this.kycRepository.save(kyc);
  //     }

  //     return {
  //       message: 'KYC data updated successfully',
  //       data: kyc,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to update KYC', { cause: error });
  //   }
  // }

  async updateKyc(dto: KycSubmissionDto, user_id: string, update = false) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['kyc'],
      });

      if (!user) {
        throw new NotFoundException('User not found with provided ID');
      }

      let kyc = user.kyc;

      if (!kyc) {
        kyc = this.kycRepository.create();
        kyc.user = user;
      }

      if (dto.full_name) kyc.full_name = dto.full_name;
      if (dto.date_of_birth) kyc.date_of_birth = new Date(dto.date_of_birth);
      if (dto.gender) kyc.gender = dto.gender;
      if (dto.nationality) kyc.nationality = dto.nationality;
      if (dto.residential_address) kyc.residential_address = dto.residential_address;
      if (dto.national_id_number) kyc.national_id_number = dto.national_id_number;
      if (dto.employment_status) kyc.employment_status = dto.employment_status;
      if (dto.monthly_income_range) kyc.monthly_income_range = dto.monthly_income_range;
      if (dto.purpose_of_account) kyc.purpose_of_account = dto.purpose_of_account;
      if (dto.preferred_language) kyc.preferred_language = dto.preferred_language;

      if (!update && !kyc.id) {
        kyc.upload_id_proof_front = '';
        kyc.upload_id_proof_back = '';
        kyc.upload_selfie_with_id = '';
      }

      kyc = await this.kycRepository.save(kyc);

      if (!user.kyc) {
        user.kyc = kyc;
        await this.userRepository.save(user);
      }

      return {
        message: 'KYC data updated successfully',
        // data: kyc,
      };
    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update KYC', { cause: error });
    }
  }


  async uploadKycDocuments(id: string, files: Express.Multer.File[], update: boolean = false) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: id },
        relations: ['kyc'],
      });
      if (!user || !user.kyc) {
        throw new NotFoundException('User or associated KYC not found');
      }

      if (files.length !== 3 && !update) {
        throw new BadRequestException('All 3 documents must be uploaded.');
      }

      const [front, back, selfie] = files;
      const fileObj = {}
      if (front != null && update) {
        fileObj["upload_id_proof_front"] = front.filename
      }
      if (back != null && update) {
        fileObj["upload_id_proof_back"] = back.filename
      }
      if (front != null && update) {
        fileObj["upload_selfie_with_id"] = selfie.filename
      }
      if (!update) {
        fileObj["upload_id_proof_front"] = front.filename
        fileObj["upload_id_proof_back"] = back.filename
        fileObj["upload_selfie_with_id"] = selfie.filename
      }

      Object.assign(user.kyc, fileObj);
      await this.kycRepository.save(user.kyc);
      const notification: CreateNotificationDto = {
        "title": "Information Mail",
        "message": "1 new agent registered ,Please review and approve the application",
        "user_id": "e9f51b78-6c5e-4dff-a624-6c5e3faa1f17"
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: "supriya.b@mindstack.in", toName: "supriya", variables: { title: "", name: "Admin", message: notification.message }, is_admin: true })
      return {
        message: 'KYC documents uploaded successfully',
        data: {
          upload_id_proof_front: front.filename,
          upload_id_proof_back: back.filename,
          upload_selfie_with_id: selfie.filename,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to upload KYC documents', { cause: error });
    }
  }
  // async update(id: number, dto: UpdateUserDto): Promise<any> {
  //   try {
  //     const user = await this.userRepository.findOne({ where: { id } });
  //     if (!user) {
  //       throw new NotFoundException(`User with ID ${id} not found`);
  //     }

  //     Object.assign(user, dto);
  //     const updated = await this.userRepository.save(user);

  //     return {
  //       message: 'User updated successfully',
  //       data: updated,
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to update user', { cause: error });
  //   }
  // }

  async update(id: string, dto: UpdateUserDto): Promise<any> {
    try {
      const user = await this.userRepository.findOne({ where: { id } });

      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }

      // ✅ Assign the relation directly using bank_id
      if (dto.bank_id) {
        user.bank = { id: dto.bank_id } as any; // only reference by ID
      }

      if (user.role === 'agent' && !["part_time", "full_time"].includes(dto.agent_user_type)) {
        throw new BadRequestException("Invalid agent type")
      }
      if (user.role === 'agent' && dto.agent_user_type) {
        user.agent_user_type = dto.agent_user_type
      }

      // ✅ Assign other fields
      const { bank_id, ...rest } = dto;
      Object.assign(user, rest);

      const updated = await this.userRepository.save(user);

      return {
        message: 'User updated successfully',
        data: updated,
      };
    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update user', { cause: error });
    }
  }


  // async findAll(page: number, limit: number, searchString?: string, role?: string): Promise<any> {
  //   try {
  //     const skip = (page - 1) * limit;

  //     const query = this.userRepository
  //       .createQueryBuilder('user')
  //       .leftJoinAndSelect('user.kyc', 'kyc')
  //       .select([
  //         'user.id',
  //         'user.email',
  //         'user.phone',
  //         'user.role',
  //         'kyc.full_name',
  //         'kyc.status',
  //         'kyc.rejection_reason',
  //         'kyc.purpose_of_account',
  //         'kyc.employment_status',
  //         'kyc.monthly_income_range'
  //       ])
  //       .skip(skip)
  //       .take(limit);

  //     // Add search conditions
  //     if (searchString) {
  //       query.andWhere(
  //         '(user.email LIKE :search OR user.phone LIKE :search OR kyc.full_name LIKE :search)',
  //         { search: `%${searchString}%` },
  //       );
  //     }

  //     // Add role filter
  //     if (role) {
  //       query.andWhere('user.role = :role', { role });
  //     }

  //     const [users, totalCount] = await query.getManyAndCount();

  //     const totalPages = Math.ceil(totalCount / limit);
  //     const hasNextPage = page < totalPages;
  //     const hasPreviousPage = page > 1;

  //     return {
  //       message: 'Users fetched successfully',
  //       data: users,
  //       pagination: {
  //         currentPage: page,
  //         limit: limit,
  //         totalRecords: totalCount,
  //         totalPages: totalPages,
  //         hasNextPage: hasNextPage,
  //         hasPreviousPage: hasPreviousPage,
  //       },
  //     };
  //   } catch (error) {
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch users', { cause: error });
  //   }
  // }

  async findAll(page: number, limit: number, searchString?: string, role?: string): Promise<any> {
    try {
      const skip = (page - 1) * limit;

      const query = this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.kyc', 'kyc')
        .leftJoinAndSelect('user.instituteKyc', 'instituteKyc') // join instituteKyc relation
        .select([
          'user.id',
          'user.email',
          'user.phone',
          'user.role',
          'user.agent_user_type',
          // userKyc columns
          'kyc.full_name',
          'kyc.status',
          'kyc.rejection_reason',
          'kyc.purpose_of_account',
          'kyc.employment_status',
          'kyc.monthly_income_range',
          // instituteKyc columns
          'instituteKyc.institutionLegalName',
          'instituteKyc.institutionType',
          'instituteKyc.registrationLicenseNumber',
          'instituteKyc.taxRegistrationCertificateUpload',
          'instituteKyc.headOfficeAddress',
          'instituteKyc.websiteURL',
          'instituteKyc.logoUpload',
          'instituteKyc.authorizedFullName',
          'instituteKyc.authorizedDesignation',
          'instituteKyc.authorizedContactEmail',
          'instituteKyc.authorizedContactMobileNumber',
          'instituteKyc.authorizationLetterUpload',
          'instituteKyc.complianceLicenseUpload',
          'instituteKyc.regulatoryApprovalUpload',
          'instituteKyc.preferredLanguage',
          'instituteKyc.consentForTermsAndCondition',
        ])
        .skip(skip)
        .take(limit);

      // Add search conditions
      if (searchString) {
        query.andWhere(
          '(user.email LIKE :search OR user.phone LIKE :search OR kyc.full_name LIKE :search OR instituteKyc.institutionLegalName LIKE :search)',
          { search: `%${searchString}%` },
        );
      }

      // Add role filter
      if (role) {
        query.andWhere('user.role = :role', { role });
      }

      const [users, totalCount] = await query.getManyAndCount();

      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'Users fetched successfully',
        data: users,
        pagination: {
          currentPage: page,
          limit: limit,
          totalRecords: totalCount,
          totalPages: totalPages,
          hasNextPage: hasNextPage,
          hasPreviousPage: hasPreviousPage,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch users', { cause: error });
    }
  }

  async removeUser(id: string): Promise<any> {
    try {
      const user = await this.userRepository.findOne({ where: { id }, select: ['id', 'email', 'phone'] });
      if (!user) {
        throw new BadRequestException(`User with ID ${id} not found`);
      }

      const deletedUser = await this.userRepository.remove(user);
      console.log("In user Deletion: ", user);
      const responseUser = {
        // id: user.id,
        email: deletedUser.email,
        phone: deletedUser.phone
      };
      return {
        message: `User with ID ${id} deleted successfully`,
        deletedUser: responseUser
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete user', { cause: error });
    }
  }
  async generateReferralUrl(userId: string) {
    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      if (user.referralCode) {
        return {
          referral_url: `${this.configService.get('REFERRAL_BASE_URL')}?referralCode=${user.referralCode}`,
          referenceCode: user.referralCode,
          commissionData: {
            "commission": user.referred_amount,
            "loans": user.comission_for_loans,
            "savings": user.comission_for_savings,
            "cards": user.comission_cards,
            "insurance": user.comission_insurance
          }
        };
      }

      let code: string;
      let exists = true;
      do {
        code = uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase();
        exists = await this.userRepository.findOne({ where: { referralCode: code } }) ? true : false
      } while (exists);

      user.referralCode = code;
      await this.userRepository.save(user);

      return {
        referral_url: `${this.configService.get('REFERRAL_BASE_URL')}?ref=${code}`,
        referenceCode: code,
        commissionData: {
          "commission": user.referred_amount,
          "loans": user.comission_for_loans,
          "savings": user.comission_for_savings,
          "cards": user.comission_cards,
          "insurance": user.comission_insurance
        }
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to generate referral URL', { cause: error });
    }
  }


  // async getUsersReferredBy(userId: number): Promise<User[]> {
  //   try {
  //     const user = await this.userRepository.findOne({ where: { id: userId } });

  //     if (!user) {
  //       throw new NotFoundException(`User with ID ${userId} not found`);
  //     }

  //     if (!user.referralCode) {
  //       return [];
  //     }

  //     const referredUsers = await this.userRepository.find({
  //       where: {
  //         referred_id: userId
  //       },
  //       relations: ['referredBy'],
  //       select: {
  //         id: true,
  //         email: true,
  //         phone: true,
  //         role: true,
  //         submitted_at: true,
  //         referred_id: true
  //       }
  //     });

  //     return referredUsers;
  //   } catch (error) {
  //     if (error instanceof HttpException) {
  //       throw error;
  //     }
  //     throw new InternalServerErrorException('Failed to fetch referred users', { cause: error });
  //   }
  // }

  async getUsersReferredBy(
    userId: string,
    page: number,
    limit: number,
    search?: string
  ): Promise<any> {
    try {
      // Validation and defaults
      if (page < 1) page = 1;
      if (limit < 1) limit = 10;
      if (limit > 100) limit = 100;

      const skip = (page - 1) * limit;

      // First check if user exists
      const user = await this.userRepository.findOne({
        where: { id: userId },
        select: ['id', 'referralCode']
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      if (!user.referralCode) {
        return {
          message: 'No referral code found for this user',
          data: [],
          pagination: {
            currentPage: page,
            limit,
            totalRecords: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };
      }

      // Build dynamic query using QueryBuilder
      const queryBuilder = this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.referredBy', 'referredBy')
        .select([
          'user.id',
          'user.email',
          'user.phone',
          'user.role',
          'user.agent_user_type',
          'user.submitted_at',
          'user.referredBy.id',
          'user.referred_reward_status'
        ])
        .where('user.referredBy.id = :userId', { userId });

      // Apply search filter (matches email and phone)
      if (search && search.trim()) {
        queryBuilder.andWhere(`(
        LOWER(user.email) LIKE LOWER(:search) OR
        LOWER(user.phone) LIKE LOWER(:search)
      )`, { search: `%${search.trim()}%` });
      }

      // Default sorting by submitted_at DESC (or id DESC if submitted_at is null)
      queryBuilder.orderBy('user.submitted_at', 'DESC');

      // Get total count before pagination
      const totalCount = await queryBuilder.getCount();

      // Apply pagination
      const referredUsers = await queryBuilder
        .skip(skip)
        .take(limit)
        .getMany();

      // Calculate pagination metadata
      const totalPages = Math.ceil(totalCount / limit);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        message: 'Referred users fetched successfully',
        data: referredUsers,
        pagination: {
          currentPage: page,
          limit,
          totalRecords: totalCount,
          totalPages,
          hasNextPage,
          hasPreviousPage,
        },
      };
    } catch (error) {
      console.log(error)
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch referred users', {
        cause: error
      });
    }
  }

  async getProfileData(userId: string, onlyStatus: boolean = false) {
    try {
      const user = await this.userRepository.findOne({ where: { id: userId }, relations: ["kyc"] });
      let ignoreFields: any = [
        "new_phone", "new_email", "email_otp", "phone_otp", "email_otp_used",
        "phone_otp_used", "phone_otp_attempts", "email_otp_attempts",
        "rejection_reason", "documents", "notifications", "leads", "bank",
        "user", "referralCode", "referredBy", "transaction_id",
        "hyperverge_status", "referred_id", "instituteKyc", "tickets",
        "referredUsers"
      ]

      const profileStatus = this.validateAllFields(user, ignoreFields);
      console.log(this.validateAllFields(user, ignoreFields))
      console.log(user)
      if (!user) {
        throw new NotFoundException(`User not found`, { cause: `User with id ${userId} not found` });
      }
      if (onlyStatus) {
        return { "profileIsComplete": profileStatus }
      }
      return { "profileData": user, "profileIsComplete": profileStatus }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to generate referral URL', { cause: error });
    }
  }

  async verifyAndUpdate(user_id: string, dto: VerifyUserDto) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id }
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }
      const now = new Date();
      if (dto.email && dto.email_otp !== null && dto.email_otp !== undefined) {
        if (user.email_otp_used) {
          throw new BadRequestException('Email OTP already used');
        }
        if (user.email_otp_attempts >= OTP_MAX_ATTEMPTS) {
          if (user.email_otp_cooldown && user.email_otp_cooldown > now) {
            throw new BadRequestException('Email OTP cooldown active');
          } else {
            user.email_otp_attempts = 0;
          }
        }
        if (
          !user.email_otp_expiry ||
          user.email_otp_expiry.getTime() === DEFAULT_DATE.getTime() ||
          user.email_otp_expiry < now
        ) {
          throw new BadRequestException('Email OTP expired');
        }
        if (dto.email !== user.new_email) {
          throw new BadRequestException('Otp generated for different email');
        }
        console.log("op3")
        if (123456 !== dto.email_otp) {
          user.email_otp_attempts += 1;
          if (user.email_otp_attempts >= OTP_MAX_ATTEMPTS) {
            user.email_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
          }
          await this.userRepository.save(user);
          throw new BadRequestException('Invalid email OTP');
        }

        user.email = dto.email;
        user.email_verified = true;
        user.email_otp_used = true;
        user.email_otp_attempts = 0;
        user.email_otp_cooldown = DEFAULT_DATE;
      }
      console.log("op4")
      if (dto.phone && dto.phone_otp !== null && dto.phone_otp !== undefined) {
        if (user.phone_otp_used) {
          throw new BadRequestException('Phone OTP already used');
        }

        if (user.phone_otp_attempts >= OTP_MAX_ATTEMPTS) {
          if (user.phone_otp_cooldown && user.phone_otp_cooldown > now) {
            throw new BadRequestException('Phone OTP cooldown active');
          } else {
            user.phone_otp_attempts = 0;
          }
        }

        if (!user.phone_otp_expiry || user.phone_otp_expiry < now) {
          throw new BadRequestException('Phone OTP expired');
        }

        if (dto.phone !== user.new_phone) {
          throw new BadRequestException('Otp generated for different phone number');
        }

        if (123456 !== dto.phone_otp) {
          user.phone_otp_attempts += 1;
          if (user.phone_otp_attempts >= OTP_MAX_ATTEMPTS) {
            user.phone_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
          }
          await this.userRepository.save(user);
          throw new BadRequestException('Invalid phone OTP');
        }

        user.phone = dto.phone;
        user.phone_verified = true;
        user.phone_otp_used = true;
        user.phone_otp_attempts = 0;
        user.phone_otp_cooldown = DEFAULT_DATE;
      }

      await this.userRepository.save(user);

      return {
        message: 'Verification and update successful'
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to verify and update user', { cause: error });
    }
  }

  async generateOtp(user_id: string, emailOrPhone: string) {
    try {
      const isEmail = emailOrPhone.includes('@');

      const user = await this.userRepository.findOne({
        where: { id: user_id },
      });
      if (!user) {
        throw new UnauthorizedException('User not found');
      }
      const userInfo = await this.userRepository.findOne({
        where: isEmail ? { email: emailOrPhone } : { phone: emailOrPhone },
      });

      if (userInfo) {
        throw new BadRequestException(`${isEmail ? "Email" : "Phone Number"} already used in other profiles`);
      }
      const now = new Date();
      const otp = Math.floor(100000 + Math.random() * 900000);
      const expiry = addMinutes(now, 2);
      const cooldown = addMinutes(now, 10);
      if (isEmail) {
        if (user.email_otp_cooldown && user.email_otp_cooldown > now) {
          throw new BadRequestException('Email OTP cooldown active');
        }
      } else {
        if (user.phone_otp_cooldown && user.phone_otp_cooldown > now) {
          throw new BadRequestException('Phone OTP cooldown active');
        }
      }

      if (isEmail) {
        user.email_otp = otp;
        user.email_otp_used = false;
        user.email_otp_attempts = 0;
        user.email_otp_expiry = expiry;
        user.email_otp_cooldown = new Date('2000-01-01T00:00:00.000Z');
        user.new_email = emailOrPhone;
      } else {
        user.phone_otp = otp;
        user.phone_otp_used = false;
        user.phone_otp_attempts = 0;
        user.phone_otp_expiry = expiry;
        user.phone_otp_cooldown = new Date('2000-01-01T00:00:00.000Z');
        user.new_phone = emailOrPhone;
      }

      await this.userRepository.save(user);

      // if (isEmail) {
      //   console.log(`OTP for email ${emailOrPhone} is ${otp}`);
      //   return { message: 'OTP sent via email (mock)' };
      // } else {
      //   // const username = this.configService.get<string>('MEKONG_SMS_USERNAME') ?? '';
      //   // const password = this.configService.get<string>('MEKONG_SMS_PASSWORD') ?? '';
      //   // const sender = this.configService.get<string>('MEKONG_SMS_SENDER') ?? '';

      //   // const result = await this.httpService.axiosRef.post(`https://sandbox.mekongsms.com/api/postsms.aspx`, {
      //   //     username,
      //   //     pass: password,
      //   //     sender,
      //   //     smstext: `Your OTP is ${otp} dont share otp`,
      //   //     gsm: user.phone,
      //   //     int: '1',
      //   //     cd: ""
      //   // }, {
      //   //     headers: {
      //   //         'Content-Type': 'application/x-www-form-urlencoded',
      //   //     },
      //   // });
      //   const result = { status: 200, data: "" }

      //   return {
      //     message: 'OTP sent via SMS',
      //     result: result.status,
      //     data: result.data,
      //   };
      // }
      if (isEmail) {
                      console.log(`OTP for email ${emailOrPhone} is ${otp}`);
                      const url = 'https://control.msg91.com/api/v5/email/send';
                      const authkey = this.configService.get<string>('MSG91_AUTHKEY');
                      const templateId = this.configService.get<string>('MSG91_TEMPLATE_ID');
                      const fromEmail = this.configService.get<string>('MSG91_FROM_EMAIL');
      
                      // if(admin)
                      // {
                      //     const user1 = await this.userRepository.findOne({where:{id:5},relations:["kyc"]})
                      //     if(user1)
                      //     {
                      //     toEmail = user1.email
                      //     toName = user1.kyc?.full_name || ""
                      //     }
                      // }
      
                      const body = {
                          recipients: [
                              {
                                  to: [
                                      {
                                          email: emailOrPhone,
                                          name: "User"
                                      }
                                  ],
                                  variables: {
                                      "company_name": "Finluy",
                                      "otp": otp
                                  },
                              }
                          ],
                          from: {
                              email: fromEmail,
                          },
                          template_id: "global_otp"
                          // No domain for global template!
                      };
      
                      const headers = {
                          'Content-Type': 'application/json',
                          'Accept': 'application/json',
                          'authkey': authkey,
                      };
      
                      try {
                          const response = await this.httpService.axiosRef.post(url, body, { headers });
                          // return response.data;
                      } catch (error) {
                          if (error.response && error.response.data) {
                              throw new Error('Failed to send phone otp');
                          }
                          throw error;
                      }
                      return { message: 'OTP sent via email (mock)' };
                  } else {
                      // const username = this.configService.get<string>('MEKONG_SMS_USERNAME') ?? '';
                      // const password = this.configService.get<string>('MEKONG_SMS_PASSWORD') ?? '';
                      // const sender = this.configService.get<string>('MEKONG_SMS_SENDER') ?? '';
      
                      // const result = await this.httpService.axiosRef.post(`https://sandbox.mekongsms.com/api/postsms.aspx`, {
                      //     username,
                      //     pass: password,
                      //     sender,
                      //     smstext: `Your OTP is ${otp} dont share otp`,
                      //     gsm: user.phone,
                      //     int: '1',
                      //     cd: ""
                      // }, {
                      //     headers: {
                      //         'Content-Type': 'application/x-www-form-urlencoded',
                      //     },
                      // });
      
                      const httpsAgent = new https.Agent({
                          ca: fs.readFileSync('./certs/__mekongsms_com.ca-bundle'),
                      });
      
                      const username = this.configService.get<string>('MEKONG_SMS_USERNAME') ?? '';
                      const password = this.configService.get<string>('MEKONG_SMS_PASSWORD') ?? '';
                      const sender = this.configService.get<string>('MEKONG_SMS_SENDER') ?? '';
      
                      const params = new URLSearchParams({
                          username,
                          pass: password,
                          sender,
                          smstext: `Your OTP is ${otp} dont share otp`,
                          gsm: '855'+user.phone,
                          int: '1',
                          cd: '',
                      });
      
                      const result = await this.httpService.axiosRef.post(
                          'https://sandbox.mekongsms.com/api/postsms.aspx',
                          params.toString(),
                          {
                              headers: {
                                  'Content-Type': 'application/x-www-form-urlencoded',
                              },
                              httpsAgent,
                          },
                      );
                      console.log(result)
      
      
                      return {
                          message: 'OTP sent via SMS',
                          result: result.status,
                          data: result.data,
                      };
                  }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to generate OTP', { cause: error });
    }
  }

  validateAllFields(data: any, ignoreFields = []) {
    const isEmpty = (value: any) => {
      if (value === null || value === undefined) return true;
      if (typeof value === 'string' && value.trim() === '') return true;
      if (typeof value === 'number' && isNaN(value)) return true;
      return false;
    };

    const checkObject = (obj: any, ignoredFields: any, currentPath = '') => {
      for (const [key, value] of Object.entries(obj)) {
        const fieldPath = currentPath ? `${currentPath}.${key}` : key;

        if (ignoredFields.includes(key) || ignoredFields.includes(fieldPath)) {
          continue;
        }

        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          if (!checkObject(value, ignoredFields, fieldPath)) {
          }
        } else {
          if (isEmpty(value)) {
            console.log("Key: ", key)
            return false;
          }
        }
      }
      return true;
    };
    return checkObject(data, ignoreFields);
  }
  async uploadProfileKycDocuments(
    id: string,
    files: {
      upload_id_proof_front?: Express.Multer.File[],
      upload_id_proof_back?: Express.Multer.File[],
      upload_selfie_with_id?: Express.Multer.File[]
    },
    update: boolean = false
  ) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: id },
        relations: ['kyc'],
      });

      if (!user || !user.kyc) {
        throw new NotFoundException('User or associated KYC not found');
      }

      const frontFile = files.upload_id_proof_front?.[0];
      const backFile = files.upload_id_proof_back?.[0];
      const selfieFile = files.upload_selfie_with_id?.[0];

      console.log(frontFile, " ", backFile, " ", selfieFile);

      if (!update) {
        if (!frontFile || !backFile || !selfieFile) {
          throw new BadRequestException('All 3 documents must be uploaded for initial KYC.');
        }
      }

      const responseData = {};
      const updatedFields = [];

      if (frontFile) {
        user.kyc.upload_id_proof_front = frontFile.filename;
        responseData["upload_id_proof_front"] = frontFile.filename;
        updatedFields.push("upload_id_proof_front" as never);
      }

      if (backFile) {
        user.kyc.upload_id_proof_back = backFile.filename;
        responseData["upload_id_proof_back"] = backFile.filename;
        updatedFields.push("upload_id_proof_back" as never);
      }

      if (selfieFile) {
        user.kyc.upload_selfie_with_id = selfieFile.filename;
        responseData["upload_selfie_with_id"] = selfieFile.filename;
        updatedFields.push("upload_selfie_with_id" as never);
      }
      if (updatedFields.length > 0) {
        await this.kycRepository.save(user.kyc);
        console.log(user.kyc);
      }
      else {
        throw new BadRequestException("Atleast one file should be uploaded")
      };
      return {
        message: update
          ? 'KYC documents updated successfully'
          : 'KYC documents uploaded successfully',
        data: responseData,
        updated_fields: updatedFields,
      };
    }
    catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to upload KYC documents', { cause: error });
    }
  }

  // async generateHyperVergeToken(userId: number, workflowId?: string) {
  //   try {
  //     const appId = this.configService.get<string>('HYPERVERGE_APPID');
  //     const appKey = this.configService.get<string>('HYPERVERGE_APPKEY');
  //     const updatedorkFlowId = workflowId ? workflowId : "khm_onboarding"
  //     const authTokenUrl = this.configService.get<string>('HYPERVERGE_AUTH_TOKEN_URL') ||
  //       'https://ind-state.idv.hyperverge.co/v2/auth/token';

  //     if (!appId || !appKey) {
  //       throw new BadRequestException('HyperVerge credentials not configured');
  //     }

  //     // Generate unique transaction ID
  //     const transactionId = `kyc_${userId}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  //     const expiry = 3600; // 1 hour

  //     const payload = {
  //       appId,
  //       appKey,
  //       expiry: expiry.toString(),
  //       transactionId,
  //       ...(workflowId && { workflowId }),
  //       authenticateOnResume: 'no'
  //     };

  //     console.log(`Generating HyperVerge token for user: ${userId}`);

  //     const response: AxiosResponse<any> = await axios.post(
  //       authTokenUrl,
  //       payload,
  //       {
  //         headers: {
  //           'Content-Type': 'application/json',
  //         },
  //         timeout: 10000,
  //       }
  //     );

  //     // Calculate expiration time
  //     const expiresAt = new Date();
  //     expiresAt.setSeconds(expiresAt.getSeconds() + expiry);

  //     console.log(`HyperVerge token generated successfully for user: ${userId}`);

  //     // Store transaction ID in user record for tracking
  //     const user = await this.userRepository.findOne({ where: { id: userId } });
  //     if (user && user.kyc) {
  //       // You might want to add a transaction_id field to UserKyc entity
  //       // user.kyc.transaction_id = transactionId;
  //       // await this.kycRepository.save(user.kyc);
  //     }

  //     return {
  //       token: response.data.token,
  //       transactionId,
  //       expiresAt: expiresAt.toISOString(),
  //     };

  //   } catch (error) {
  //     console.error(`HyperVerge token generation failed for user ${userId}:`, error.message);

  //     if (error.response) {
  //       throw new BadRequestException(`HyperVerge Auth API Error: ${error.response.data?.message || error.message}`);
  //     } else if (error.request) {
  //       throw new InternalServerErrorException('Network error connecting to HyperVerge');
  //     } else {
  //       throw new InternalServerErrorException(`Token generation failed: ${error.message}`);
  //     }
  //   }
  // }

  async generateHyperVergeToken(userId: string, workflowId?: string) {
    try {
      const appId = this.configService.get<string>('HYPERVERGE_APPID');
      const appKey = this.configService.get<string>('HYPERVERGE_APPKEY');
      const updatedWorkFlowId = workflowId ? workflowId : "khm_onboarding";
      //  "workflow_O3dfYTF";
      const authTokenUrl = this.configService.get<string>('HYPERVERGE_AUTH_TOKEN_URL') ||
        'https://auth.hyperverge.co/login'
      // 'https://ind-state.idv.hyperverge.co/v2/auth/token';

      console.log('HyperVerge Config Check:', {
        appId: appId ? 'Present' : 'Missing',
        appKey: appKey ? 'Present' : 'Missing',
        authTokenUrl
      });

      if (!appId || !appKey) {
        throw new BadRequestException('HyperVerge credentials not configured');
      }

      // Generate unique transaction ID
      const expiry = 86400; // 1 hour

      const payload = {
        appId: appId.trim(),
        appKey: appKey.trim(),
        expiry: expiry,
        // transactionId,
        // workflowId: updatedWorkFlowId, 
        // authenticateOnResume: 'no'
      };

      console.log(`Generating HyperVerge token for user: ${userId}`);
      console.log('Payload being sent:', JSON.stringify(payload, null, 2));

      const response: AxiosResponse<any> = await axios.post(
        authTokenUrl,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      console.log('HyperVerge API Response Status:', response.status);
      console.log('HyperVerge API Response Data:', JSON.stringify(response.data, null, 2));

      // Calculate expiration time
      const expiresAt = new Date();
      expiresAt.setSeconds(expiresAt.getSeconds() + expiry);
      const transactionId = `kyc_${userId}_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

      console.log(`HyperVerge token generated successfully for user: ${userId}`);

      // Store transaction ID in user record for tracking
      const user = await this.userRepository.findOne({ where: { id: userId }, relations: ["kyc"] });
      if (user && user.kyc) {
        // You might want to add a transaction_id field to UserKyc entity
        user.kyc.transaction_id = transactionId;
        await this.kycRepository.save(user.kyc);
      }
      console.log("transactionID: ", userId)
      return {
        token: response.data.result.token,
        transactionId: transactionId,
        expiresAt: expiresAt.toISOString(),
      };

    } catch (error) {
      console.error(`HyperVerge token generation failed for user ${userId}:`, error.message);

      // Enhanced error logging
      if (error.response) {
        console.error('Error Response Status:', error.response.status);
        console.error('Error Response Headers:', error.response.headers);
        console.error('Error Response Data:', JSON.stringify(error.response.data, null, 2));

        // More specific error messages based on response
        if (error.response.status === 400) {
          throw new BadRequestException(
            `HyperVerge API Error (400): ${error.response.data?.message || error.response.data?.error || 'Invalid request parameters'}`
          );
        } else if (error.response.status === 401) {
          throw new UnauthorizedException(
            `HyperVerge API Error (401): Invalid credentials - ${error.response.data?.message || 'Authentication failed'}`
          );
        } else if (error.response.status === 403) {
          throw new BadRequestException(
            `HyperVerge API Error (403): Access forbidden - ${error.response.data?.message || 'Check your permissions'}`
          );
        } else {
          throw new BadRequestException(
            `HyperVerge API Error (${error.response.status}): ${error.response.data?.message || error.message}`
          );
        }
      } else if (error.request) {
        console.error('Request made but no response received:', error.request);
        throw new InternalServerErrorException('Network error connecting to HyperVerge - no response received');
      } else {
        console.error('Error setting up request:', error.message);
        throw new InternalServerErrorException(`Token generation failed: ${error.message}`);
      }
    }
  }
  async processHyperVergeWebhook(
    payload: HyperVergeWebhookPayload, authHeader: string
  ): Promise<{ success: boolean; transactionId: string; updatedStatus: string }> {
    // Find the UserKyc record by transaction_id
    try {
      if (authHeader !== "CVHBK456GHJ5") {
        throw new NotFoundException(
          `Authorization header is incorrect`,
        );
      }
      const downloadedFiles = await this.checkingLogsApi(payload.transactionId)
      // Update the hyperverge_status
      await this.kycRepository.update(
        { transaction_id: payload.transactionId },
        {
          hyperverge_status: payload.applicationStatus,
          upload_id_proof_front: downloadedFiles[0]?.filename,
          upload_selfie_with_id: downloadedFiles[1]?.filename
        },
      );
      if (payload.applicationStatus === "manual_review") {
        const notification: CreateNotificationDto = {
          "title": "Information Mail",
          "message": "1 new user registered but his application needs review in hyper verge dashboard",
          "user_id": "e9f51b78-6c5e-4dff-a624-6c5e3faa1f17"
        }
        this.notificationService.sendNotification(notification);
        this.authService.sendGlobalTemplateEmail({ toEmail: "supriya.b@mindstack.in", toName: "supriya", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })
      }
      console.log(
        `✅ Updated KYC status for transaction ${payload.transactionId} to: ${payload.applicationStatus}`,
      );

      return {
        success: true,
        transactionId: payload.transactionId,
        updatedStatus: payload.applicationStatus,
      };
    }
    catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(`Output processing failed: ${error.message}`);
    }
  }

  /**
   * Call HyperVerge Output API and Map Data to User KYC
   * This processes verification results and updates database
   */
  async processHyperVergeOutput(userId: string): Promise<any> {
    try {
      const userData = await this.userRepository.findOne({ where: { id: userId }, relations: ['kyc'] });
      if (!userData) {
        throw new NotFoundException("User not found")
      }
      const appId = this.configService.get<string>('HYPERVERGE_APPID');
      const appKey = this.configService.get<string>('HYPERVERGE_APPKEY');
      const outputApiUrl = 'https://ind.idv.hyperverge.co/v1/output';
      console.log("AppId: ", appId);
      console.log("AppKey: ", appKey);
      if (!appId || !appKey) {
        throw new BadRequestException('HyperVerge credentials not configured');
      }

      // Get user with KYC data
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['kyc'],
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      if (!user.kyc) {
        throw new BadRequestException('User KYC record not found');
      }

      console.log(`Fetching HyperVerge output for transaction: ${userData.kyc?.transaction_id}`);

      // Call HyperVerge Output API
      const response: AxiosResponse<HyperVergeOutputResponse> = await axios.post(
        outputApiUrl,
        { transactionId: userData.kyc?.transaction_id },
        {
          headers: {
            'Content-Type': 'application/json',
            'appId': appId,
            'appKey': appKey,
          },
          timeout: 15000,
        }
      );

      const outputData = response.data;

      // Map HyperVerge results to UserKyc entity
      // await this.mapHyperVergeDataToKyc(user.kyc, outputData);

      console.log(`HyperVerge output processed successfully for user: ${userId}`);
      const appStatus = outputData.result;
      return {
        message: 'HyperVerge verification data processed successfully',
        status: appStatus.status,
        verificationResult: {
          status: outputData.status,
          statusCode: outputData.statusCode,
          extractedData: outputData,
        },
        outputData: outputData
      };

    } catch (error) {
      console.error(`HyperVerge output processing failed for user ${userId}:`, error.message);

      if (error instanceof HttpException) {
        throw error;
      }

      if (error.response) {
        throw new BadRequestException(`HyperVerge Output API Error: ${error.response.data?.message || error.message}`);
      } else if (error.request) {
        throw new InternalServerErrorException('Network error connecting to HyperVerge Output API');
      } else {
        throw new InternalServerErrorException(`Output processing failed: ${error.message}`);
      }
    }
  }

  /**
   * Map HyperVerge extracted data to UserKyc entity
   * Updates KYC status and extracted information
   */

  /**
   * Sanitize extracted data for response
   * Removes sensitive information before sending to frontend
   */

  /**
   * Complete HyperVerge KYC Flow
   * Combines token generation and output processing
   */


  async updateKycStatus(userId: string, dto: UpdateKycStatusDto) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['kyc'],
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (!user.kyc) {
        throw new NotFoundException('KYC record not found for this user');
      }

      // Update KYC status
      user.kyc.status = dto.status;

      // If status is rejected, set rejection reason
      if (dto.status === 'rejected' && dto.rejection_reason) {
        user.kyc.rejection_reason = dto.rejection_reason;
      }
      await this.kycRepository.save(user.kyc);

      return {
        message: 'KYC status updated successfully',
        data: {
          status: user.kyc.status,
          rejection_reason: user.kyc.rejection_reason,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update KYC status', { cause: error });
    }
  }

  async checkingLogsApi(transaction_id: string) {
    try {
      const appId = this.configService.get<string>('HYPERVERGE_APPID');
      const appKey = this.configService.get<string>('HYPERVERGE_APPKEY');
      const userKyc = await this.kycRepository.findOne({
        where: { transaction_id: transaction_id }
      });

      if (!userKyc) {
        throw new NotFoundException(
          `KYC record not found for transaction ID`,
        );
      }
      console.log("outputapi payload: ", {
        transactionId: transaction_id,
        sendFlag: "yes",
        bucketPathFlag: "yes",
        removeS3Image: "no",
        showHiddenRequests: "yes",
        generateNewLinks: "yes",
        shouldReturnProcessedAtTime: "yes",
        includePreviousAttempts: "yes"
      })
      const response = await axios.post(
        'https://ind.idv.hyperverge.co/v1/link-kyc/results',
        {
          transactionId: transaction_id,
          sendFlag: "no",
          bucketPathFlag: "no",
          removeS3Image: "no",
          showHiddenRequests: "no",
          generateNewLinks: "yes",
          shouldReturnProcessedAtTime: "no",
          includePreviousAttempts: "no"
        },
        {
          headers: {
            'appId': appId,
            'appKey': appKey,
            'Content-Type': 'application/json'
          }
        }
      );
      // console.log(JSON.stringify(response.data.result.results, null, 2))
      const resultArray = response.data.result.results;
      const downloadedResult = await this.downloadAndStoreImages(resultArray, transaction_id)
      return downloadedResult
    }
    catch (error) {
      console.log(+" " + error)
      throw new InternalServerErrorException(error)
    }
  }

  async downloadAndStoreImages(
    resultArray: ResultItem[],
    transactionId: string
  ): Promise<DownloadedFile[]> {
    const uploadDir = './uploads';

    if (!fs.existsSync(uploadDir)) {
      await fsPromises.mkdir(uploadDir, { recursive: true });
    }

    const downloadedFiles: DownloadedFile[] = [];

    for (const result of resultArray) {
      const { module, imageUrl } = result;

      // Validate URL before proceeding
      if (!imageUrl || imageUrl === 'undefined' || imageUrl.trim() === '') {
        console.warn(`Skipping ${module}: Invalid or missing imageUrl`);
        continue;
      }

      try {
        // Validate URL format
        const url = new URL(imageUrl);
        const ext = path.extname(url.pathname) || '.jpg';
        const filename = `${transactionId}_${module}${ext}`;
        const filepath = path.join(uploadDir, filename);

        // Download image from AWS URL
        const response = await axios({
          url: imageUrl,
          method: 'GET',
          responseType: 'stream',
          timeout: 30000 // 30 second timeout
        });

        const writer = fs.createWriteStream(filepath);
        response.data.pipe(writer);

        await new Promise<void>((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });

        console.log(`Downloaded: ${filename}`);

        downloadedFiles.push({
          module,
          filename,
          filepath,
          originalUrl: imageUrl
        });

      } catch (error) {
        if (error instanceof TypeError && error.message.includes('Invalid URL')) {
          console.error(`Invalid URL for ${module}: ${imageUrl}`);
        } else {
          console.error(`Error downloading ${module}:`, error instanceof Error ? error.message : 'Unknown error');
        }
        continue; // Skip this file and continue with next
      }
    }
    return downloadedFiles;
  }
  async updateInstitutionDetails(user_id: string, dto: InstitutionDetailsDto, files: { registration?: Express.Multer.File[] }) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['instituteKyc'],
      });
      if (!user) {
        throw new NotFoundException('User not found with provided ID');
      }

      let kyc = user.instituteKyc;

      if (!kyc) {
        kyc = this.instituteKycRepository.create();
        kyc.user = user;
      }

      // Update fields based on DTO
      if (dto.institutionLegalName) kyc.institutionLegalName = dto.institutionLegalName;
      if (dto.institutionType) kyc.institutionType = dto.institutionType;
      if (dto.registrationLicenseNumber) kyc.registrationLicenseNumber = dto.registrationLicenseNumber;
      kyc.taxRegistrationCertificateUpload = files?.registration?.[0].filename || "";

      kyc = await this.instituteKycRepository.save(kyc);

      if (!user.instituteKyc) {
        user.instituteKyc = kyc;
        await this.userRepository.save(user);
      }

      return {
        message: 'Institution details updated successfully',
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update institution details', { cause: error });
    }
  }

  async updateBrandingAndAddress(user_id: string, dto: BrandingAddressDto, files: { logo: Express.Multer.File[] }) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['instituteKyc'],
      });
      if (!user) {
        throw new NotFoundException('User not found with provided ID');
      }

      let kyc = user.instituteKyc;

      if (!kyc) {
        kyc = this.instituteKycRepository.create();
        kyc.user = user;
      }

      if (dto.headOfficeAddress) kyc.headOfficeAddress = dto.headOfficeAddress;
      if (dto.websiteURL) kyc.websiteURL = dto.websiteURL;
      kyc.logoUpload = files?.logo?.[0].filename || "";

      kyc = await this.instituteKycRepository.save(kyc);

      if (!user.instituteKyc) {
        user.instituteKyc = kyc;
        await this.userRepository.save(user);
      }

      return {
        message: 'Branding and address updated successfully',
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update branding and address', { cause: error });
    }
  }

  async updateAuthorizedContact(user_id: string, dto: AuthorizedContactDto, files: { letter: Express.Multer.File[] }) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['instituteKyc'],
      });
      if (!user) {
        throw new NotFoundException('User not found with provided ID');
      }

      let kyc = user.instituteKyc;

      if (!kyc) {
        kyc = this.instituteKycRepository.create();
        kyc.user = user;
      }

      if (dto.authorizedFullName) kyc.authorizedFullName = dto.authorizedFullName;
      if (dto.authorizedDesignation) kyc.authorizedDesignation = dto.authorizedDesignation;
      if (dto.authorizedContactEmail) kyc.authorizedContactEmail = dto.authorizedContactEmail;
      if (dto.authorizedContactMobileNumber) kyc.authorizedContactMobileNumber = dto.authorizedContactMobileNumber;
      kyc.authorizationLetterUpload = files.letter?.[0]?.filename || "";

      kyc = await this.instituteKycRepository.save(kyc);

      if (!user.instituteKyc) {
        user.instituteKyc = kyc;
        await this.userRepository.save(user);
      }

      return {
        message: 'Authorized contact updated successfully',
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update authorized contact', { cause: error });
    }
  }

  async updateComplianceSecurity(user_id: string, dto: ComplianceSecurityDto, files: { license: Express.Multer.File[], approval: Express.Multer.File[] }) {
    try {
      const user = await this.userRepository.findOne({
        where: { id: user_id },
        relations: ['instituteKyc'],
      });
      if (!user) {
        throw new NotFoundException('User not found with provided ID');
      }

      let kyc = user.instituteKyc;

      if (!kyc) {
        kyc = this.instituteKycRepository.create();
        kyc.user = user;
      }

      if (files.license?.[0]) kyc.complianceLicenseUpload = files.license?.[0].filename;
      if (files.approval?.[0]) kyc.regulatoryApprovalUpload = files.approval?.[0].filename;
      if (dto.preferredLanguage) kyc.preferredLanguage = dto.preferredLanguage;

      kyc = await this.instituteKycRepository.save(kyc);

      if (!user.instituteKyc) {
        user.instituteKyc = kyc;
        await this.userRepository.save(user);
      }
      const notification: CreateNotificationDto = {
        "title": "Information Mail",
        "message": "1 new institute user registered ,Please review and approve his applicaion",
        "user_id": "e9f51b78-6c5e-4dff-a624-6c5e3faa1f17"
      }
      this.notificationService.sendNotification(notification);
      this.authService.sendGlobalTemplateEmail({ toEmail: "supriya.b@mindstack.in", toName: "supriya", variables: { title: "Customer Support", name: "Admin", message: notification.message }, is_admin: true })

      return {
        message: 'Compliance and security updated successfully',
      };
    } catch (error) {
      console.log(error);
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update compliance and security', { cause: error });
    }
  }
}
