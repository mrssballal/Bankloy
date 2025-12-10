import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFiles, UseInterceptors, Header, HttpCode, HttpStatus, ParseIntPipe, Query, Request, All } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FileFieldsInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { KycSubmissionDto } from './dto/userkyc.dto';
import { Public } from 'src/auth/decorators/publicDecorator';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { VerifyUserDto } from 'src/auth/dtos/verifyUserDto';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { RegisterDto } from 'src/auth/dtos/registerDto';
import { AllowTemporaryToken } from 'src/auth/decorators/temporaryTokenDecorator';
import { UpdateKycSubmissionDto } from './dto/updateUserKyc.dto';
import { UpdateKycStatusDto } from './dto/updateKycDto';
import { InstitutionDetailsDto, BrandingAddressDto, AuthorizedContactDto, ComplianceSecurityDto } from './dto/institute-kyc.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService
  ) { }
  // @Public()
  // @Get("/checkoutputapi")
  // async checkOutputapi()
  // {
  //   this.usersService.checkingLogsApi()
  // }

  // @Public()
  @HttpCode(200)
  @Post('/generateotp')
  async generateotp(@CurrentUser("user_id") id: string, @Body("emailOrPhone") emailOrPhone: string) {
    console.log("ID: ", id);
    console.log("emailOrPhone: ", emailOrPhone);
    return this.usersService.generateOtp(id, emailOrPhone)
  }

  @Roles("admin")
  @Patch(':id/kyc/status')
  async updateKycStatus(
    @Param('id') userId: string,
    @Body() updateKycStatusDto: UpdateKycStatusDto,
  ) {
    return this.usersService.updateKycStatus(userId, updateKycStatusDto);
  }

  // @Public()
  @Get("referralData")
  async generateReferralCode(@CurrentUser("user_id") userId: string) {
    console.log("demo");
    return this.usersService.generateReferralUrl(userId);
  }

  @Get("referredUsers")
  async fetchReferredUsers(@CurrentUser("user_id") userId: string,@Query("limit",ParseIntPipe) limit:number, @Query("page",ParseIntPipe) page:number,@Query("search") search:string) {
    console.log("demo");
    return this.usersService.getUsersReferredBy(userId,page,limit,search);
  }

  // @Public()
  @AllowTemporaryToken()
  @Get("hvtoken")
  async generateToken(@CurrentUser("user_id") userId: string) {
    console.log("demo");
    return this.usersService.generateHyperVergeToken(userId);
  }

  @Public()
  @HttpCode(200)
  @Post("webhook")
  async webhookUrl(@Request() request: any) {
    console.log(request.headers['auth-key']);
    console.log("Webhook request body: " + request.body)
    return this.usersService.processHyperVergeWebhook(request.body, request.headers['auth-key'])
  }

  // @Public()
  @AllowTemporaryToken()
  @Get("checkhvKyc")
  async checkKycStatus(@CurrentUser("user_id") userId: string) {
    return this.usersService.processHyperVergeOutput(userId)
  }

  // @Public()
  @HttpCode(200)
  @Post('/verifyemailorphone')
  async verifyAndUpdatePhoneOrMail(@CurrentUser("user_id" ) id: string, @Body() verifyAndUpdate: VerifyUserDto) {
    return this.usersService.verifyAndUpdate(id, verifyAndUpdate)
  }


  @Get('/profiledata')
  async getProfileData(@CurrentUser("user_id") id: string) {
    return this.usersService.getProfileData(id)
  }

  @Get('/profilestatus')
  async getProfileStatus(@CurrentUser("user_id") id: string) {
    return this.usersService.getProfileData(id, true)
  }

  @Roles("admin")
  @Post()
  createUserFromAdmin(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Roles("admin")
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Roles("admin")
  @Get()
  async findAll(@Query('page') page: string, @Query('limit') limit: string, @Query('searchString') searchString: string, @Query('role') role: string) {
    return this.usersService.findAll(parseInt(page), parseInt(limit), searchString, role);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Roles("admin")
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.usersService.removeUser(id);
  }

  @AllowTemporaryToken()
  @Post("/kyc")
  @HttpCode(200)
  async updateKycDetails(@Body() dto: KycSubmissionDto, @CurrentUser() user: any) {
    console.log("api is hit")
    return this.usersService.updateKyc(dto, user.user_id);
  }

  @Post("/profiledetails")
  @HttpCode(200)
  async updateprofileDetails(@Body() dto: UpdateKycSubmissionDto, @CurrentUser() user: any) {
    console.log("api is hit")
    return this.usersService.updateKyc(dto, user.user_id, true);
  }

  @AllowTemporaryToken()
  @Post('/uploaddocuments')
  @HttpCode(200)
  @UseInterceptors(
    FilesInterceptor('files', 3, {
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
  async uploadKycDocuments(
    @UploadedFiles() files: Express.Multer.File[],
    // @Body() body: { email: string; phone: string },
    @CurrentUser("user_id") id: string
  ) {
    // return this.usersService.uploadKycDocuments(body.email, body.phone, files);
    return this.usersService.uploadKycDocuments(id, files);
  }

  @Post('/updatedocuments')
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'upload_id_proof_front', maxCount: 1 },
      { name: 'upload_id_proof_back', maxCount: 1 },
      { name: 'upload_selfie_with_id', maxCount: 1 },
    ], {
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
  async updateKycDocuments(
    @UploadedFiles() files: {
      upload_id_proof_front?: Express.Multer.File[],
      upload_id_proof_back?: Express.Multer.File[],
      upload_selfie_with_id?: Express.Multer.File[]
    },
    @CurrentUser("user_id") id: string
  ) {
    return this.usersService.uploadProfileKycDocuments(id, files, true);
  }

  @AllowTemporaryToken()
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'registration', maxCount: 1 },
    ], {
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
  @Post('institution-details')
  async updateInstitutionDetails(
    @CurrentUser('user_id') userId: string,
    @Body() dto: InstitutionDetailsDto,
    @UploadedFiles() files: { registration: Express.Multer.File[] }
  ) {
    return this.usersService.updateInstitutionDetails(userId, dto, files);
  }

  @AllowTemporaryToken()
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'logo', maxCount: 1 },
    ], {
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
  @Post('branding-address')
  async updateBrandingAndAddress(
    @CurrentUser('user_id') userId: string,
    @Body() dto: BrandingAddressDto,
    @UploadedFiles() files: { logo: Express.Multer.File[] }
  ) {
    return this.usersService.updateBrandingAndAddress(userId, dto, files);
  }

  @AllowTemporaryToken()
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'letter', maxCount: 1 },
    ], {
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
  @Post('authorized-contact')
  async updateAuthorizedContact(
    @CurrentUser('user_id') userId: string,
    @Body() dto: AuthorizedContactDto,
    @UploadedFiles() files: { letter: Express.Multer.File[] }
  ) {
    return this.usersService.updateAuthorizedContact(userId, dto, files);
  }

  @AllowTemporaryToken()
  @HttpCode(200)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'license', maxCount: 1 },
      { name: 'approval', maxCount: 1 }
    ], {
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
  @Post('compliance-security')
  async updateComplianceSecurity(
    @CurrentUser('user_id') userId: string,
    @Body() dto: ComplianceSecurityDto,
    @UploadedFiles() files: { license: Express.Multer.File[],approval:Express.Multer.File[] }
  ) {
    return this.usersService.updateComplianceSecurity(userId, dto,files);
  }
}
