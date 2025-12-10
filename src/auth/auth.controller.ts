import { BadRequestException, Body, Controller, Get, HttpCode, Post, ValidationPipe } from '@nestjs/common';
import { RegisterDto } from './dtos/registerDto';
import { AuthService } from './auth.service';
import { Public } from './decorators/publicDecorator';
import { LoginDto } from './dtos/loginDto';
import { VerifyUserDto } from './dtos/verifyUserDto';
import { CurrentUser } from './decorators/currentUser';
import { passwordDto } from './dtos/passwordDto';
import { AllowTemporaryToken } from './decorators/temporaryTokenDecorator';

@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService) { }
    @Public()
    @Post("/register")
    @HttpCode(200)
    async registerUser(@Body() registerDto: RegisterDto) {
        console.log("register is hit")
        return this.authService.register(registerDto)
    }

    @Public()
    @Post("/register/agent")
    @HttpCode(200)
    async registerAgent(@Body() registerDto: RegisterDto) {
        console.log("register is hit")
        return this.authService.register(registerDto,"agent")
    }

    @Public()
    @Post("/register/institute")
    @HttpCode(200)
    async registerBankUser(@Body() registerDto: RegisterDto) {
        console.log("register is hit")
        return this.authService.register(registerDto,"institute")
    }

    
    @Public()
    @Post("/generateotp")
    @HttpCode(200)
    async generateOtp(@Body('emailOrPhone') emailOrPhone: string) {
        return this.authService.generateOtp(emailOrPhone)
    }
    @Public()
    @Post("/login")
    @HttpCode(200)
    async login(@Body() registerDto: LoginDto) {
        return this.authService.login(registerDto, "user")
    }
    @Public()
    @Post("/verifyuser")
    @HttpCode(200)
    async verifyUser(@Body() verifyUser: VerifyUserDto) {
        return this.authService.verifyUser(verifyUser, false)
    }

    @AllowTemporaryToken()
    @Post("/setpassword")
    @HttpCode(200)
    async setPassword(@CurrentUser() user: any, @Body() data: passwordDto) {
        return this.authService.setPassword(user.user_id, data.password)
    }
    @Public()
    @Post("/verifyotp")
    @HttpCode(200)
    async verifyOtp(@Body() verifyUser: VerifyUserDto) {
        return this.authService.verifyUser(verifyUser, false)
    }
    @Public()
    @Post('socialLogin/google')
    @HttpCode(200)
    async googleLogin(@Body('idToken') idToken: string) {
        if (!idToken) {
            throw new BadRequestException('Missing accessToken');
        }
        return this.authService.socialLoginGoogle(idToken)
    }

    @Public()
    @Post('socialLogin/facebook')
    @HttpCode(200)
    async facebookLogin(@Body('accessToken') accessToken: string) {
        if (!accessToken) {
            throw new BadRequestException('Missing accessToken');
        }
        return this.authService.socialLoginFacebook(accessToken)
    }

    @Public()
    @Get("")
    @HttpCode(200)
    async sendEmail()
    {
       return this.authService.sendGlobalTemplateEmail({toEmail:"venkatesh.kp@mindstack.in",toName:"vasu",variables:{"name":"vasu","title":"Customer support"}})
    }
}
