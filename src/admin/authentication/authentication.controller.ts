import { Body, Controller, HttpCode, Post, ValidationPipe } from '@nestjs/common';
import { Public } from 'src/auth/decorators/publicDecorator';
import { RegisterDto } from 'src/auth/dtos/registerDto';
import { AuthenticationService } from './authentication.service';
import { AuthService } from 'src/auth/auth.service';
import { LoginDto } from 'src/auth/dtos/loginDto';

@Public()
@Controller('admin/auth')
export class AuthenticationController {
  // constructor(private readonly authService: AuthenticationService) { }
  constructor(private readonly authService: AuthService) { }

  @Post("/login")
  @HttpCode(200)
  async login(@Body() registerDto: LoginDto) {
    const adminUsers = ["admin", "institute", "agent"]
    return this.authService.login(registerDto, adminUsers)
  }
  @Post("/registerInstituteUser/")
  @HttpCode(200)
  async register(@Body() registerDto: RegisterDto) {
    console.log("register is hit")
    return this.authService.register(registerDto,"institute")
  }
  @Post("/registerAgentUser/")
  @HttpCode(200)
  async registerAgentUser(@Body() registerDto: RegisterDto) {
    console.log("register is hit")
    return this.authService.register(registerDto,"agent")
  }
}
