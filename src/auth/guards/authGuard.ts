// import {
//   CanActivate,
//   ExecutionContext,
//   Injectable,
//   UnauthorizedException,
//   ForbiddenException,
// } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import { JwtService } from '@nestjs/jwt';
// import { Request } from 'express';
// import { Reflector } from '@nestjs/core';
// import { IS_PUBLIC_KEY } from '../decorators/publicDecorator';
// import { ROLES_KEY } from '../decorators/rolesDecorator';

// @Injectable()
// export class JwtAuthGuard implements CanActivate {
//   constructor(
//     private jwtService: JwtService,
//     private configService: ConfigService,
//     private reflector: Reflector,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     // 1. Check if route is marked public
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);
//     if (isPublic) return true;

//     // 2. Extract token from Authorization header
//     const request = context.switchToHttp().getRequest();
//     const token = this.extractTokenFromHeader(request);
//     if (!token) throw new UnauthorizedException('No token provided');

//     try {
//       // 3. Verify and attach user payload
//       const payload = await this.jwtService.verifyAsync(token, {
//         secret: this.configService.get<string>('JWT_SECRET_KEY'),
//       });
//       if(payload?.temporary_token==true)
//       {

//       }
//       request.user = payload;
//     } catch {
//       throw new UnauthorizedException('Invalid token');
//     }

//     // 4. Check if @Roles is present
//     const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);

//     if (!requiredRoles || requiredRoles.length === 0) {
//       // No roles specified, let it pass
//       return true;
//     }

//     // 5. If @Roles present, validate user role
//     const userRole = request.user?.role;
//     if (!requiredRoles.includes(userRole)) {
//       throw new ForbiddenException('You do not have permission to access this resource');
//     }

//     return true;
//   }

//   private extractTokenFromHeader(request: Request): string | undefined {
//     const [type, token] = request.headers.authorization?.split(' ') ?? [];
//     return type === 'Bearer' ? token : undefined;
//   }
// }


import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/publicDecorator';
import { ROLES_KEY } from '../decorators/rolesDecorator';
import { ALLOW_TEMPORARY_TOKEN_KEY } from '../decorators/temporaryTokenDecorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Check if route is marked public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    // 2. Extract token from Authorization header
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) throw new UnauthorizedException('No token provided');

    try {
      // 3. Verify and attach user payload
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET_KEY'),
      });

      // 4. Handle temporary token logic
      if (payload?.temporary_token === true) {
        const allowTemporaryToken = this.reflector.getAllAndOverride<boolean>(
          ALLOW_TEMPORARY_TOKEN_KEY,
          [context.getHandler(), context.getClass()]
        );
        
        if (!allowTemporaryToken) {
          throw new ForbiddenException('Temporary tokens are not allowed for this endpoint');
        }
      }

      request.user = payload;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error; // Re-throw ForbiddenException
      }
      throw new UnauthorizedException('Invalid token');
    }

    // 5. Check if @Roles is present
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 6. If @Roles present, validate user role
    const userRole = request.user?.role;
    if (!requiredRoles.includes(userRole)) {
      throw new ForbiddenException('You do not have permission to access this resource');
    }

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
