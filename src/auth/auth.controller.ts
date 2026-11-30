import {
    Body,
    Controller,
    Get,
    Post,
    Req,
    UseGuards,
  } from '@nestjs/common';
  import { Request } from 'express';
  
  import { AuthService } from './auth.service.js';
  import { LoginDto } from './dto/login.dto.js';
  import { JwtAuthGuard } from './jwt-auth.guard.js';
  
  interface AuthenticatedRequest extends Request {
    user: {
      sub: string;
      email: string;
    };
  }
  
  @Controller('auth')
  export class AuthController {
    constructor(private readonly authService: AuthService) {}
  
    @Post('login')
    login(@Body() data: LoginDto) {
      return this.authService.login(data);
    }
  
    @UseGuards(JwtAuthGuard)
    @Get('me')
    getProfile(@Req() request: AuthenticatedRequest) {
      return {
        id: request.user.sub,
        email: request.user.email,
      };
    }
  }