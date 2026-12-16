import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RateLimitGuard, RateLimitService } from './rate-limit.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, RateLimitService, RateLimitGuard, JwtAuthGuard],
  exports: [AuthService, RateLimitService],
})
export class AuthModule {}
