import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export const RATE_LIMIT_KEY = 'rate_limit';

export type RateLimitOptions = {
  name: string;
  limit: number;
  windowMs: number;
};

export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);

export type LimiterResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

@Injectable()
export class RateLimitService {
  private readonly hits = new Map<string, number[]>();

  consume(key: string, limit: number, windowMs: number): LimiterResult {
    const now = Date.now();
    const active = this.activeHits(key, now, windowMs);

    if (active.length >= limit) {
      const retryAfterMs = active[0] + windowMs - now;
      this.hits.set(key, active);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
      };
    }

    active.push(now);
    this.hits.set(key, active);
    this.cleanup(now);
    return {
      allowed: true,
      remaining: Math.max(0, limit - active.length),
      retryAfterSeconds: 0,
    };
  }

  count(key: string, windowMs: number): LimiterResult {
    const now = Date.now();
    const active = this.activeHits(key, now, windowMs);
    this.hits.set(key, active);

    if (active.length === 0) {
      return { allowed: true, remaining: 0, retryAfterSeconds: 0 };
    }

    const retryAfterMs = active[0] + windowMs - now;
    return {
      allowed: true,
      remaining: active.length,
      retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }

  hit(key: string, windowMs: number): number {
    const now = Date.now();
    const active = this.activeHits(key, now, windowMs);
    active.push(now);
    this.hits.set(key, active);
    return active.length;
  }

  clear(key: string): void {
    this.hits.delete(key);
  }

  reset(): void {
    this.hits.clear();
  }

  private activeHits(key: string, now: number, windowMs: number): number[] {
    const windowStart = now - windowMs;
    return (this.hits.get(key) ?? []).filter((timestamp) => timestamp > windowStart);
  }

  private cleanup(now: number): void {
    if (this.hits.size < 5000) {
      return;
    }
    const staleBefore = now - 60 * 60 * 1000;
    for (const [key, timestamps] of this.hits) {
      if (timestamps.every((timestamp) => timestamp <= staleBefore)) {
        this.hits.delete(key);
      }
    }
  }
}

export function tooManyRequests(retryAfterSeconds: number): HttpException {
  return new HttpException(
    {
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
      error: 'Too Many Requests',
      message:
        'Demasiados pedidos. Aguarda alguns minutos antes de tentares novamente.',
      retryAfterSeconds,
    },
    HttpStatus.TOO_MANY_REQUESTS,
  );
}

export function getClientIp(request: Request): string {
  return request.ip || request.socket?.remoteAddress || 'unknown';
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly limiter: RateLimitService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const rule = this.reflector.getAllAndOverride<RateLimitOptions | undefined>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!rule) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const result = this.limiter.consume(
      `${rule.name}:${getClientIp(request)}`,
      rule.limit,
      rule.windowMs,
    );

    if (!result.allowed) {
      response.setHeader('Retry-After', String(result.retryAfterSeconds));
      throw tooManyRequests(result.retryAfterSeconds);
    }

    response.setHeader('X-RateLimit-Limit', String(rule.limit));
    response.setHeader('X-RateLimit-Remaining', String(result.remaining));
    return true;
  }
}

export type AuthenticatedUser = {
  id: string;
  email: string;
};

export type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new HttpException('Sessão não autenticada.', HttpStatus.UNAUTHORIZED);
    }
    return request.user;
  },
);
