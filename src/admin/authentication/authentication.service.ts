import { BadRequestException, HttpException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { LoginDto } from 'src/auth/dtos/loginDto';
import { RegisterDto } from 'src/auth/dtos/registerDto';
import { User } from 'src/users/entity/user.entity';
import { UsersService } from 'src/users/users.service';
import { Repository } from 'typeorm';

@Injectable()
export class AuthenticationService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService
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
    //             role:"user"
    //         });
    //         await this.userRepository.save(user);
    //         const payload = { user_id: user.id, email: user.email };
    //         const token = this.jwtService.sign(payload);
    //         return { message: 'User registered',accessToken:token ,role:"user"};
    //     } catch (error) {
    //         if (error instanceof HttpException) {
    //             throw error;
    //         }
    //         // throw new Error()
    //         throw new InternalServerErrorException('Registration failed', { cause: error });
    //     }
    // }






    // async login(loginDto: LoginDto) {
    //     try {
    //         let user: User | null;
    //         const isEmail  = loginDto.emailOrPhone.includes('@')
    //         if (isEmail) {
    //             user = await this.userRepository.findOne({
    //                 where: { email: loginDto.emailOrPhone },
    //                 relations: ['bank'],
    //             });
    //         } else {
    //             user = await this.userRepository.findOne({
    //                 where: { phone: loginDto.emailOrPhone },
    //                 relations: ['bank'],
    //             });
    //         }
    //         if (!user) {
    //             throw new UnauthorizedException('User not found');
    //         }
    //         console.log(user.role)
    //         if (!["admin", "institute"].includes(user.role)) {
    //             throw new UnauthorizedException('Use Admin or institute Credentials');
    //         }

    //         // if (user.attempts >= 3) {
    //         //     throw new BadRequestException('Maximum Attempts have reached ,Click resend otp');
    //         // }

    //         // if (user.used === true) {
    //         //     throw new BadRequestException('OTP already used');
    //         // }

    //         if(!isEmail){
    //         if (user.otp !== loginDto.otp) {
    //             user.attempts = user.attempts + 1
    //             await this.userRepository.save(user);
    //             throw new UnauthorizedException('Invalid OTP');
    //             }
    //         }else{
    //             if (loginDto.otp !== 123456) {
    //             user.attempts = user.attempts + 1
    //             await this.userRepository.save(user);
    //             throw new UnauthorizedException('Invalid OTP');
    //             }
    //         }
    //         user.used = true;
    //         await this.userRepository.save(user);
    //         const payload = { user_id: user.id, email: user.email, bank_id: user.bank?.id, bank: user?.bank?.bank_name };
    //         const token = this.jwtService.sign(payload);
    //         return { message: 'Login successful', accessToken: token, role: user.role, bank: user.bank };
    //     } catch (error) {
    //         if (error instanceof HttpException) {
    //             throw error;
    //         }
    //         throw new InternalServerErrorException('Login failed', { cause: error });
    //     }
    // }

    async login(loginDto: LoginDto) {
        try {
            const isEmail = loginDto.emailOrPhone.includes('@');

            const user = await this.userRepository.findOne({
                where: isEmail
                    ? { email: loginDto.emailOrPhone }
                    : { phone: loginDto.emailOrPhone },
                relations: ['bank'],
            });

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            if (!["admin", "institute"].includes(user.role)) {
                throw new UnauthorizedException('Use Admin or Institute credentials');
            }

            const now = new Date();

            // --- EMAIL OTP Login ---
            //             if (isEmail) {
            //                 if (user.email_otp_used) {
            //                     throw new BadRequestException('Email OTP already used');
            //                 }

            //                 if (user.email_otp_cooldown && user.email_otp_cooldown > now) {
            //                     throw new BadRequestException('Email OTP cooldown active');
            //                 }

            //                 if (user.email_otp_expiry < now) {
            //                     throw new BadRequestException('Email OTP expired');
            //                 }

            //                 if (user.email_otp !== loginDto.otp) {
            //                     user.email_otp_attempts += 1;
            //                     if (user.email_otp_attempts >= 3) {
            //                         user.email_otp_cooldown = new Date(now.getTime() + 10 * 60000); // 10 min
            //                     }
            //                     await this.userRepository.save(user);
            //                     throw new UnauthorizedException('Invalid Email OTP');
            //                 }

            //                 // Success
            //                 user.email_otp_used = true;
            //                 user.email_verified = true;
            //                 user.email_otp_attempts = 0;
            //                 user.email_otp_cooldown = new Date('2000-01-01T00:00:00.000Z')
            // ;
            //             }

            //             // --- PHONE OTP Login ---
            //             else {
            //                 if (user.phone_otp_used) {
            //                     throw new BadRequestException('Phone OTP already used');
            //                 }

            //                 if (user.phone_otp_cooldown && user.phone_otp_cooldown > now) {
            //                     throw new BadRequestException('Phone OTP cooldown active');
            //                 }

            //                 if (user.phone_otp_expiry < now) {
            //                     throw new BadRequestException('Phone OTP expired');
            //                 }

            //                 if (user.phone_otp !== loginDto.otp) {
            //                     user.phone_otp_attempts += 1;
            //                     if (user.phone_otp_attempts >= 3) {
            //                         user.phone_otp_cooldown = new Date(now.getTime() + 10 * 60000); // 10 min
            //                     }
            //                     await this.userRepository.save(user);
            //                     throw new UnauthorizedException('Invalid Phone OTP');
            //                 }

            //                 // Success
            //                 user.phone_otp_used = true;
            //                 user.phone_verified = true;
            //                 user.phone_otp_attempts = 0;
            //                 user.phone_otp_cooldown = new Date('2000-01-01T00:00:00.000Z')
            // ;
            //             }
            if (user.password !== loginDto.password) {
                throw new BadRequestException("Wrong password entered")
            }

            await this.userRepository.save(user);

            const payload = {
                user_id: user.id,
                bank_id: user?.bank?.id,
            };

            const token = this.jwtService.sign(payload);

            return {
                message: 'Login successful',
                accessToken: token,
                role: user.role,
                bank: user.bank,
            };
        } catch (error) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException('Login failed', { cause: error });
        }
    }
}
