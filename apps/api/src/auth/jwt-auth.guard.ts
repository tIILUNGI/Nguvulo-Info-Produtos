import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { AuthService } from './auth.service.js';
import { ACCESS_COOKIE, readCookie } from './cookies.js';
import type { AuthenticatedRequest } from './rate-limit.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    const bearerToken =
      typeof header === 'string' && header.toLowerCase().startsWith('bearer ')
        ? header.slice(7).trim()
        : undefined;
    const token = readCookie(request, ACCESS_COOKIE) ?? bearerToken;

    if (!token) {
      throw new UnauthorizedException('Sessão não iniciada.');
    }

    let payload: { sub?: string };
    try {
      payload = await this.auth.verifyAccessToken(token);
    } catch {
      throw new UnauthorizedException('Sessão expirada. Inicia sessão novamente.');
    }

    if (!payload.sub) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, status: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    request.user = { id: user.id, email: user.email };
    return true;
  }
}
