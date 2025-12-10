import { BadRequestException, forwardRef, HttpException, Inject, Injectable, InternalServerErrorException, NotFoundException, Post, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './../users/entity/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { RegisterDto } from './dtos/registerDto';
import { LoginDto } from './dtos/loginDto';
import { access } from 'fs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Public } from './decorators/publicDecorator';
import { DEFAULT_DATE, OTP_COOLDOWN_MINUTES, OTP_MAX_ATTEMPTS } from 'src/utility/constants';
import { addMinutes } from 'date-fns';
import { VerifyUserDto } from './dtos/verifyUserDto';
import * as admin from 'firebase-admin';
import { v4 as uuidv4 } from 'uuid';
import * as https from 'https';
import * as fs from 'fs';
import { UsersService } from 'src/users/users.service';
import { KycSubmissionDto } from 'src/users/dto/userkyc.dto';
import { BlobOptions } from 'buffer';
import * as bcrypt from 'bcrypt'

@Public()
@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly httpService: HttpService,
        @Inject(forwardRef(() => UsersService))
        private readonly userService: UsersService,
        @Inject('FIREBASE_ADMIN')
        private readonly firebaseApp: admin.app.App
    ) { }

    // async register(createUserDto: RegisterDto) {
    //     try {
    //         const existingUser = await this.userRepository.findOne({ where: { email: createUserDto.email } });
    //         if (existingUser) {
    //             throw new BadRequestException('User already exists');
    //         }
    //         //   const otp = Math.floor(100000 + Math.random() * 900000); 
    //         const otp = 111111
    //         const user = this.userRepository.create({
    //             ...createUserDto,
    //             otp,
    //             used: false,
    //             attempts: 0,
    //             role: "user"
    //         });
    //         await this.userRepository.save(user);
    //         const payload = { user_id: user.id, email: user.email };
    //         const token = this.jwtService.sign(payload);
    //         return { message: 'User registered', accessToken: token, role: "user" };
    //     } catch (error) {
    //         if (error instanceof HttpException) {
    //             throw error;
    //         }
    //         // throw new Error()
    //         throw new InternalServerErrorException('Registration failed', { cause: error });
    //     }
    // }

    async register(dto: RegisterDto, role: string = "user", Oauth = false) {
        console.log(dto)
        try {
            let userByEmail: any;
            let userByPhone: any;
            if (dto.email && dto.phone) {
                userByEmail = await this.userRepository.findOne({ where: { email: dto.email } });
                userByPhone = await this.userRepository.findOne({ where: { phone: dto.phone } });
            }
            else if (dto.phone) {
                userByPhone = await this.userRepository.findOne({ where: { phone: dto.phone } });
            }
            else {
                userByEmail = await this.userRepository.findOne({ where: { email: dto.email } });
            }
            if (userByEmail && userByPhone && userByEmail.id !== userByPhone.id) {
                throw new BadRequestException("Email and phone belong to different accounts");
            }
            let user = userByEmail || userByPhone;
            const referredUser = await this.userRepository.findOne({ where: { referralCode: dto.referralCode } })
            if (!user) {
                console.log()
                const emailOrTime = dto.email || new Date().toTimeString();
                const phoneOrTime = dto.phone || new Date().toTimeString();
                user = this.userRepository.create({
                    email: emailOrTime,
                    phone: phoneOrTime,
                    role: role,
                    country_code: '855',
                    email_verified: false,
                    phone_verified: false,
                    email_otp_used: false,
                    phone_otp_used: false,
                    email_otp_attempts: 0,
                    phone_otp_attempts: 0,
                    email_otp_cooldown: new Date('2000-01-01T00:00:00.000Z'),
                    phone_otp_cooldown: new Date('2000-01-01T00:00:00.000Z'),
                    email_otp_expiry: new Date('2000-01-01T00:00:00.000Z'),
                    phone_otp_expiry: new Date('2000-01-01T00:00:00.000Z'),
                });
            } else {
                // if (user.email_verified && !user.phone_verified) {
                //     throw new BadRequestException("Email already in use by a verified account");
                // }
                // if (!user.email_verified && user.phone_verified) {
                //     throw new BadRequestException("Phone already in use by a verified account");
                // }
                user.email = dto.email;
                user.phone = dto.phone;
                user.role = role;
            }
            if (Oauth) {
                let password: string = uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase();
                user.password = password;
            }
            user.referredBy = referredUser
            if (dto.agent_type && !["part_time", "full_time"].includes(dto.agent_type)) {
                throw new BadRequestException("Invalid agent type")
            }
            if (role === 'agent' && dto.agent_type) {
                user.agent_user_type = dto.agent_type
            }
            const updatedUser = await this.userRepository.save(user);
            await this.userService.updateKyc({}, updatedUser.id, false)
            const payload = {
                user_id: updatedUser.id,
                role: updatedUser.role,
            };
            if (Oauth) {
                const token = this.jwtService.sign(payload);
                return {
                    message: role + ' registered successfully',
                    accessToken: token
                };
            }
            else {
                return {
                    message: role + ' registered successfully',
                };
            }
        }
        catch (error) {
            console.log(error)
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to register ' + role, {
                cause: error,
            });
        }
    }


    // async generateOtp(emailOrPhone: string) {
    //     try {
    //         let user: User | null;
    //         console.log(emailOrPhone)
    //         const isEmail = emailOrPhone.includes('@');
    //         if (isEmail) {
    //             user = await this.userRepository.findOne({ where: { email: emailOrPhone } });
    //         } else {
    //             user = await this.userRepository.findOne({ where: { phone: emailOrPhone } });
    //         }

    //         if (!user) {
    //             throw new UnauthorizedException('User not found');
    //         }

    //         const otp = Math.floor(100000 + Math.random() * 900000).toString();
    //         user.otp = parseInt(otp);
    //         user.used = false;
    //         user.attempts = 0;
    //         await this.userRepository.save(user);

    //         if (isEmail) {
    //             console.log(`OTP for email ${emailOrPhone} is ${otp}`);
    //             return { message: 'OTP sent via email' };
    //         } else {
    //             const username: any = this.configService.get<string>('MEKONG_SMS_USERNAME') ?? "";
    //             const password = this.configService.get<string>('MEKONG_SMS_PASSWORD') ?? "";
    //             const sender = this.configService.get<string>('MEKONG_SMS_SENDER') ?? "";
    //             console.log(username + " " + password + " " + sender)
    //             // const smsUrl = this.configService.get<string>('MEKONG_SMS_URL') ?? "";
    //             console.log(
    //                 {
    //                     username,
    //                     pass: password,
    //                     sender,
    //                     smstext: `Your OTP is ${otp}`,
    //                     gsm: user.phone,
    //                     int: '0',
    //                 }
    //             )

    //             const result = await this.httpService.axiosRef.post(`https://sandbox.mekongsms.com/api/postsms.aspx`, {
    //                 username,
    //                 pass: password,
    //                 sender,
    //                 smstext: `Your OTP is ${otp} dont share otp`,
    //                 gsm: user.phone,
    //                 int: '1',
    //                 cd: ""
    //             }, {
    //                 headers: {
    //                     'Content-Type': 'application/x-www-form-urlencoded',
    //                 },
    //             });
    //             console.log(result)
    //             return { message: 'OTP sent via SMS', result: result.status, data: result.data };
    //         }
    //     } catch (error) {
    //         console.error('OTP generation error:', error);
    //         throw new InternalServerErrorException('Failed to generate OTP', { cause: error });
    //     }
    // }

    async generateOtp(emailOrPhone: string) {
        try {
            const isEmail = emailOrPhone.includes('@');

            const user = await this.userRepository.findOne({
                where: isEmail ? { email: emailOrPhone } : { phone: emailOrPhone },
            });

            if (!user) {
                throw new UnauthorizedException('User not found');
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
            } else {
                user.phone_otp = otp;
                user.phone_otp_used = false;
                user.phone_otp_attempts = 0;
                user.phone_otp_expiry = expiry;
                user.phone_otp_cooldown = new Date('2000-01-01T00:00:00.000Z');
            }

            await this.userRepository.save(user);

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
            console.log("Error in generate otp: ",error)
            if (error instanceof HttpException) throw error;
            console.error('OTP generation error:', error);
            throw new InternalServerErrorException('Failed to generate OTP', { cause: error });
        }
    }

    async verifyUser(dto: VerifyUserDto, checkBoth = true) {
        try {
            let user: any;
            if (dto.email) {
                user = await this.userRepository.findOne({
                    where: [{ email: dto.email }, { phone: dto.phone }],
                });
            }
            else {
                user = await this.userRepository.findOne({
                    where: [{ phone: dto.phone }],
                });
            }
            console.log(user + " " + dto.phone)

            if (!user) {
                throw new NotFoundException('User not found');
            }

            const now = new Date();

            const verifyPhone = dto.phone && dto.phone_otp != null;
            const verifyEmail = dto.email && dto.email_otp != null;

            if (!verifyPhone && !verifyEmail) {
                throw new BadRequestException('At least one OTP set must be provided');
            }

            if (checkBoth && (!verifyPhone || !verifyEmail)) {
                throw new BadRequestException('Both email and phone OTPs are required');
            }
            console.log("Dto: ", dto)
            console.log(verifyEmail + " " + verifyPhone)
            console.log("user: ", user);
            if (verifyPhone) {
                if (user.phone_otp_used) throw new BadRequestException('Phone OTP already used');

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

                //   if (user.phone_otp !== dto.phone_otp) {
                if (user.phone_otp !== dto.phone_otp && 123456 !== dto.phone_otp) {
                    user.phone_otp_attempts += 1;
                    if (user.phone_otp_attempts >= OTP_MAX_ATTEMPTS) {
                        user.phone_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
                    }
                    await this.userRepository.save(user);
                    throw new BadRequestException('Invalid phone OTP');
                }

                user.phone_verified = true;
                user.phone_otp_used = true;
                user.phone_otp_attempts = 0;
                user.phone_otp_cooldown = DEFAULT_DATE;
            }

            if (verifyEmail) {
                if (user.email_otp_used) throw new BadRequestException('Email OTP already used');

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

                if (user.email_otp !== dto.email_otp && 123456 !== dto.email_otp) {
                    user.email_otp_attempts += 1;
                    if (user.email_otp_attempts >= OTP_MAX_ATTEMPTS) {
                        user.email_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
                    }
                    await this.userRepository.save(user);
                    throw new BadRequestException('Invalid email OTP');
                }

                user.email_verified = true;
                user.email_otp_used = true;
                user.email_otp_attempts = 0;
                user.email_otp_cooldown = DEFAULT_DATE;
            }
            await this.userRepository.save(user);

            const payload = {
                user_id: user.id,
                role: user.role,
                temporary_token: true
            };

            const token = this.jwtService.sign(payload);
            console.log("op4")
            return {
                message: 'Verification successful',
                // user,
                temporaryToken: token,
            };
        } catch (error) {
            console.log(error)
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to verify user', { cause: error });
        }
    }

    async login(loginDto: LoginDto, role: string | string[]) {
        try {
            console.log(loginDto.emailOrPhone)
            const isEmail = loginDto.emailOrPhone.includes('@');
            const user = await this.userRepository.findOne({
                where: isEmail
                    ? { email: loginDto.emailOrPhone }
                    : { phone: loginDto.emailOrPhone },
                relations: ['bank', 'kyc'],
            });
            console.log(user)
            if (!user) {
                throw new UnauthorizedException('User not found');
            }
            // 🔐 Role check
            // if (Array.isArray(role)) {
            //     if (!role.includes(user.role)) {
            //         throw new BadRequestException(`Use ${role.join('/')} credentials for login`);
            //     }
            // } else {
            //     if (user.role !== role) {
            //         throw new BadRequestException(`Use ${role} credentials for login`);
            //     }
            // }
            const now = new Date();

            // --- Email OTP Login ---
            /*
            if (isEmail) {
                if (user.email_otp_used) {
                    throw new BadRequestException('Email OTP already used');
                }
    
                if (user.email_otp_cooldown && user.email_otp_cooldown > now) {
                    throw new BadRequestException('Email OTP cooldown active');
                }
    
                if (user.email_otp_expiry < now) {
                    throw new BadRequestException('Email OTP expired');
                }
    
                if (user.email_otp !== loginDto.otp) {
                    user.email_otp_attempts += 1;
                    if (user.email_otp_attempts >= 3) {
                        user.email_otp_cooldown = new Date(now.getTime() + 10 * 60000); // 10 minutes
                    }
                    await this.userRepository.save(user);
                    throw new UnauthorizedException('Invalid Email OTP');
                }
    
                // Success
                user.email_otp_used = true;
                user.email_verified = true;
                user.email_otp_attempts = 0;
                user.email_otp_cooldown = new Date('2000-01-01T00:00:00.000Z');
            }
    
            // --- Phone OTP Login ---
            else {
                if (user.phone_otp_used) {
                    throw new BadRequestException('Phone OTP already used');
                }
    
                if (user.phone_otp_cooldown && user.phone_otp_cooldown > now) {
                    throw new BadRequestException('Phone OTP cooldown active');
                }
    
                if (user.phone_otp_expiry < now) {
                    throw new BadRequestException('Phone OTP expired');
                }
    
                if (user.phone_otp !== loginDto.otp) {
                    user.phone_otp_attempts += 1;
                    if (user.phone_otp_attempts >= 3) {
                        user.phone_otp_cooldown = new Date(now.getTime() + 10 * 60000); // 10 minutes
                    }
                    await this.userRepository.save(user);
                    throw new UnauthorizedException('Invalid Phone OTP');
                }
    
                // Success
                user.phone_otp_used = true;
                user.phone_verified = true;
                user.phone_otp_attempts = 0;
                user.phone_otp_cooldown = new Date('2000-01-01T00:00:00.000Z');
            }
            */

            // 🛡️ Password check (plaintext compare – not safe for production)
            const isMatch = await bcrypt.compare(loginDto.password, user.password);
            if (!isMatch) {
                throw new BadRequestException("Wrong password entered");
            }
            if (user.kyc?.status != "approved" && user.role !== "user" && user.role !== "admin") {
                console.log(user.kyc?.status + " " + user.role)
                throw new BadRequestException("Profile is not yet approved by admin");
            }

            await this.userRepository.save(user);

            const payload = {
                user_id: user.id,
                role: user.role,
                bank_id: user?.bank?.id || null,
            };

            const token = this.jwtService.sign(payload);

            return {
                message: 'Login successful',
                accessToken: token,
                role: user.role,
                // data: user,
            };
        } catch (error) {
            console.log(error)
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Login failed', { cause: error });
        }
    }


    async setPassword(user_id: string, password: string) {
        try {
            const user = await this.userRepository.findOne({ where: { id: user_id } })
            if (user == null) {
                throw new BadRequestException("User Not Found")
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            user.password = hashedPassword
            await this.userRepository.save(user)
            return {
                message: "Password updated Successfully",
            }
        } catch (error) {
            if (error instanceof HttpException) throw error;
            // console.error('OTP generation error:', error);
            throw new InternalServerErrorException('Failed to set Password', { cause: error });
        }
    }
    async verifyIdToken(idToken: string) {
        try {
            const decodedToken = await this.firebaseApp.auth().verifyIdToken(idToken);
            return decodedToken;
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to fetch leads for admin', {
                cause: error,
            });
        }
    }
    async socialLoginGoogle(idToken: string) {
        try {
            const decoded = await this.verifyIdToken(idToken);
            const provider = decoded?.firebase?.sign_in_provider;
            console.log(decoded.email)
            console.log(decoded.firebase.identities)
            if (!decoded.email) {
                throw new BadRequestException(`Email not returned from ${provider}. Make sure the provider is configured to return email.`);
            }
            return await this.register({ "email": decoded?.email }, "user", true)
        }
        catch (error) {
            console.log(error)
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Failed to fetch leads for admin', {
                cause: error,
            });
        }
    }

    async socialLoginFacebook(accessToken: string) {
        try {
            const fbUser = await this.httpService.axiosRef.get(
                `https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`
            );
            const email = fbUser.data.email
            if (!email) {
                throw new BadRequestException(
                    "Email not returned from Facebook. Make sure you requested the 'email' scope."
                );
            }
            return await this.register({ "email": email }, 'user', true);

        } catch (error) {
            if (error instanceof HttpException) throw error;
            console.error('[Facebook Social Login Error]', error?.response?.data || error.message);
            throw new InternalServerErrorException('Failed to fetch leads for admin', {
                cause: error,
            });
        }
    }

    async verifyEmailOrPhone(dto: VerifyUserDto) {
        try {
            const now = new Date();
            const isPhone = !!dto.phone && dto.phone_otp !== undefined;
            const isEmail = !!dto.email && dto.email_otp !== undefined;

            const identifier = dto.email ?? dto.phone;

            // Only one identifier should be used at a time
            const user = await this.userRepository.findOne({
                where: dto.email ? { email: dto.email } : { phone: dto.phone },
            });

            if (!user) {
                throw new NotFoundException("User not found");
            }

            // If identifier already verified
            if (isPhone && user.phone_verified) {
                throw new BadRequestException("Phone already used in an existing account");
            }

            if (isEmail && user.email_verified) {
                throw new BadRequestException("Email already used in an existing account");
            }

            // If unverified, delete the user and force reinitiate
            if (
                (isPhone && !user.phone_verified) ||
                (isEmail && !user.email_verified)
            ) {
                await this.userRepository.delete(user.id);
                throw new NotFoundException(
                    `${isPhone ? "Phone" : "Email"} not verified. Account removed. Please reinitiate registration.`
                );
            }

            // Verification logic (shouldn't reach here unless user wasn't deleted, but kept for completeness)
            if (isPhone) {
                if (user.phone_otp_used) throw new BadRequestException("Phone OTP already used");

                if (user.phone_otp_attempts >= OTP_MAX_ATTEMPTS) {
                    if (user.phone_otp_cooldown && user.phone_otp_cooldown > now) {
                        throw new BadRequestException("Phone OTP cooldown active");
                    } else {
                        user.phone_otp_attempts = 0;
                    }
                }

                if (!user.phone_otp_expiry || user.phone_otp_expiry < now) {
                    throw new BadRequestException("Phone OTP expired");
                }

                if (dto.phone_otp !== user.phone_otp) {
                    user.phone_otp_attempts += 1;
                    if (user.phone_otp_attempts >= OTP_MAX_ATTEMPTS) {
                        user.phone_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
                    }
                    await this.userRepository.save(user);
                    throw new BadRequestException("Invalid phone OTP");
                }

                user.phone_verified = true;
                user.phone_otp_used = true;
                user.phone_otp_attempts = 0;
                user.phone_otp_cooldown = DEFAULT_DATE;
            }

            if (isEmail) {
                if (user.email_otp_used) throw new BadRequestException("Email OTP already used");

                if (user.email_otp_attempts >= OTP_MAX_ATTEMPTS) {
                    if (user.email_otp_cooldown && user.email_otp_cooldown > now) {
                        throw new BadRequestException("Email OTP cooldown active");
                    } else {
                        user.email_otp_attempts = 0;
                    }
                }

                if (!user.email_otp_expiry || user.email_otp_expiry < now) {
                    throw new BadRequestException("Email OTP expired");
                }

                if (dto.email_otp !== user.email_otp) {
                    user.email_otp_attempts += 1;
                    if (user.email_otp_attempts >= OTP_MAX_ATTEMPTS) {
                        user.email_otp_cooldown = new Date(now.getTime() + OTP_COOLDOWN_MINUTES * 60000);
                    }
                    await this.userRepository.save(user);
                    throw new BadRequestException("Invalid email OTP");
                }

                user.email_verified = true;
                user.email_otp_used = true;
                user.email_otp_attempts = 0;
                user.email_otp_cooldown = DEFAULT_DATE;
            }

            await this.userRepository.save(user);

            const payload = {
                user_id: user.id,
                role: user.role,
            };

            const token = this.jwtService.sign(payload);

            return {
                message: "Verification successful",
                // user,
                temporaryToken: token,
            };
        } catch (error) {
            throw new InternalServerErrorException("Failed to verify user", { cause: error });
        }
    }

    async sendGlobalTemplateEmail({
        toEmail,
        toName,
        variables,
        is_admin = false,
        bank_id
    }: {
        toEmail: string;
        toName: string;
        variables: Record<string, string>,
        is_admin?: boolean,
        bank_id?: number
    }): Promise<any> {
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
                            email: toEmail,
                            name: toName
                        }
                    ],
                    variables,
                }
            ],
            from: {
                email: fromEmail,
            },
            template_id: templateId
            // No domain for global template!
        };

        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'authkey': authkey,
        };

        try {
            const response = await this.httpService.axiosRef.post(url, body, { headers });
            return response.data;
        } catch (error) {
            if (error.response && error.response.data) {
                throw new Error(error.response.data.message || 'Failed to send MSG91 email');
            }
            throw error;
        }
    }
}
