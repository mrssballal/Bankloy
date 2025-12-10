import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/authGuard';
import { JwtModule } from '@nestjs/jwt';
import { User } from './../users/entity/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { UsersModule } from 'src/users/users.module';

@Module({
  controllers: [AuthController,],
  providers: [AuthService,
     {
      provide:APP_GUARD,
      useClass:JwtAuthGuard
    }
  ],
  imports:[
    HttpModule,
    forwardRef(() => UsersModule),
    JwtModule.registerAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
  useFactory: async (configService: ConfigService) => ({
    secret: configService.get<string>('JWT_SECRET_KEY'),
    signOptions: { expiresIn: '1d' },
  }),
}),
TypeOrmModule.forFeature([User])
  ],
  exports: [AuthService,JwtModule],
})
export class AuthModule {}
