import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma, UserStatus } from '@prisma/client';
import { compare, hash, hashSync } from 'bcryptjs';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service.js';
import type {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateProfileDto,
} from './dto/auth.dto.js';
import {
  RateLimitService,
  tooManyRequests,
} from './rate-limit.js';

const BCRYPT_ROUNDS = 12;
const REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SHORT_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_FAILURE_WINDOW_MS = 15 * 60 * 1000;
const FORGOT_LIMIT_PER_EMAIL = 3;
const FORGOT_WINDOW_MS = 15 * 60 * 1000;
const JWT_ISSUER = 'nguvulo-api';
const JWT_AUDIENCE = 'nguvulo-web';

const USER_INCLUDE = {
  roles: { include: { role: true } },
} satisfies Prisma.UserInclude;

type UserWithRoles = Prisma.UserGetPayload<{ include: typeof USER_INCLUDE }>;

export type RequestMeta = {
  ip: string;
  userAgent: string | null;
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  accountMode: string;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  city: string | null;
  roles: string[];
  createdAt: Date;
  lastLoginAt: Date | null;
  passwordChangedAt: Date | null;
};

function toPublicUser(user: UserWithRoles): PublicUser {
  const u = user as UserWithRoles & { accountMode?: string; avatarUrl?: string | null; bio?: string | null; phone?: string | null; city?: string | null };
  return {
    id: user.id,
    name: user.displayName,
    email: user.email,
    status: user.status,
    accountMode: u.accountMode ?? 'GENERAL',
    avatarUrl: u.avatarUrl ?? null,
    bio: u.bio ?? null,
    phone: u.phone ?? null,
    city: u.city ?? null,
    roles: user.roles.map((item) => item.role.name),
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    passwordChangedAt: user.passwordChangedAt,
  };
}

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
  persistent: boolean;
  refreshExpiresAt: Date;
};

export type AuthResult = {
  user: PublicUser;
  tokens: SessionTokens;
};

export type ForgotPasswordResult = {
  message: string;
  resetUrl?: string;
};

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly dummyHash = hashSync(
    'nguvulo-placeholder-credential-2026',
    BCRYPT_ROUNDS,
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly limiter: RateLimitService,
  ) {}

  async register(dto: RegisterDto, meta: RequestMeta): Promise<AuthResult> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        'Já existe uma conta com este email. Tenta iniciar sessão.',
      );
    }

    const passwordHash = await hash(dto.password, BCRYPT_ROUNDS);

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const role = await tx.role.upsert({
          where: { name: 'CONSUMER' },
          update: {},
          create: { name: 'CONSUMER' },
        });

        return tx.user.create({
          data: {
            email: dto.email,
            passwordHash,
            displayName: dto.name,
            accountMode: dto.accountMode ?? 'GENERAL',
            status: UserStatus.ACTIVE,
            lastLoginAt: new Date(),
            roles: { create: { roleId: role.id } },
          },
          include: USER_INCLUDE,
        });
      });

      const tokens = await this.issueTokens(user.id, user.email, true, meta);
      this.logger.log(`Nova conta criada: ${user.id}`);
      return { user: toPublicUser(user), tokens };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException(
          'Já existe uma conta com este email. Tenta iniciar sessão.',
        );
      }
      throw error;
    }
  }

  async login(dto: LoginDto, meta: RequestMeta): Promise<AuthResult> {
    const failureKey = `login-fail:${meta.ip}:${dto.email}`;
    const failures = this.limiter.count(failureKey, LOGIN_FAILURE_WINDOW_MS);

    if (failures.remaining >= MAX_LOGIN_FAILURES) {
      throw tooManyRequests(failures.retryAfterSeconds);
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: USER_INCLUDE,
    });

    const passwordMatches = await compare(
      dto.password,
      user?.passwordHash ?? this.dummyHash,
    );

    if (!user || !passwordMatches) {
      this.limiter.hit(failureKey, LOGIN_FAILURE_WINDOW_MS);
      throw new UnauthorizedException('Email ou palavra-passe incorretos.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException(
        'A tua conta não está ativa. Contacta o suporte da NGuvulo.',
      );
    }

    this.limiter.clear(failureKey);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      include: USER_INCLUDE,
    });

    const remember = dto.remember ?? true;
    const tokens = await this.issueTokens(
      updated.id,
      updated.email,
      remember,
      meta,
    );

    return { user: toPublicUser(updated), tokens };
  }

  async refresh(rawToken: string | undefined, meta: RequestMeta): Promise<AuthResult> {
    if (!rawToken) {
      throw new UnauthorizedException(
        'Sessão expirada. Inicia sessão novamente.',
      );
    }

    const tokenHash = this.hashRefreshToken(rawToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: { include: USER_INCLUDE } },
    });

    if (!session) {
      throw new UnauthorizedException(
        'Sessão inválida. Inicia sessão novamente.',
      );
    }

    if (session.revokedAt) {
      // Reutilização de um token já revogado: encerra todas as sessões do utilizador.
      await this.prisma.session.updateMany({
        where: { userId: session.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException(
        'Sessão inválida. Inicia sessão novamente.',
      );
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException(
        'Sessão expirada. Inicia sessão novamente.',
      );
    }

    if (session.user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException(
        'Sessão inválida. Inicia sessão novamente.',
      );
    }

    const remember =
      session.expiresAt.getTime() - session.createdAt.getTime() >
      2 * SHORT_TTL_MS;

    const tokens = await this.rotateSession(
      session.id,
      session.user.id,
      session.user.email,
      remember,
      meta,
    );

    return { user: toPublicUser(session.user), tokens };
  }

  async logout(rawToken: string | undefined): Promise<{ message: string }> {
    if (rawToken) {
      const tokenHash = this.hashRefreshToken(rawToken);
      await this.prisma.session.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { message: 'Sessão terminada.' };
  }

  async me(userId: string): Promise<{ user: PublicUser & { activeSessions: number } }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: USER_INCLUDE,
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const activeSessions = await this.prisma.session.count({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    return { user: { ...toPublicUser(user), activeSessions } };
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<{ user: PublicUser }> {
    const data: any = {
      displayName: dto.name,
      ...(dto.accountMode ? { accountMode: dto.accountMode } : {}),
    };
    if (dto.avatarUrl !== undefined) data.avatarUrl = dto.avatarUrl || null;
    if (dto.bio !== undefined) data.bio = dto.bio || null;
    if (dto.phone !== undefined) data.phone = dto.phone || null;
    if (dto.city !== undefined) data.city = dto.city || null;
    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
      include: USER_INCLUDE,
    });
    return { user: toPublicUser(user) };
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    currentRawToken: string | undefined,
  ): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const matches = await compare(dto.currentPassword, user.passwordHash);
    if (!matches) {
      throw new BadRequestException('A palavra-passe atual não está correta.');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'A nova palavra-passe tem de ser diferente da atual.',
      );
    }

    const passwordHash = await hash(dto.newPassword, BCRYPT_ROUNDS);
    const currentHash = currentRawToken
      ? this.hashRefreshToken(currentRawToken)
      : null;

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash, passwordChangedAt: new Date() },
      }),
      this.prisma.session.updateMany({
        where: {
          userId,
          revokedAt: null,
          ...(currentHash ? { tokenHash: { not: currentHash } } : {}),
        },
        data: { revokedAt: new Date() },
      }),
      this.prisma.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Palavra-passe atualizada com sucesso.' };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
    meta: RequestMeta,
  ): Promise<ForgotPasswordResult> {
    const emailLimit = this.limiter.consume(
      `forgot-email:${dto.email}`,
      FORGOT_LIMIT_PER_EMAIL,
      FORGOT_WINDOW_MS,
    );

    if (!emailLimit.allowed) {
      throw tooManyRequests(emailLimit.retryAfterSeconds);
    }

    const genericMessage: ForgotPasswordResult = {
      message:
        'Se existir uma conta associada a este email, receberás um link para redefinir a palavra-passe.',
    };

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true, status: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return genericMessage;
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashResetToken(rawToken);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: now },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
        },
      }),
    ]);

    const webUrl = this.config.get<string>('WEB_URL', 'http://localhost:3000');
    const resetUrl = `${webUrl.replace(/\/$/, '')}/redefinir-palavra-passe?token=${rawToken}`;
    const exposeResetLink =
      this.config.get<string>('NODE_ENV') !== 'production' ||
      this.config.get<string>('AUTH_EXPOSE_RESET_LINK') === 'true';

    this.logger.log(
      `Pedido de reposição de palavra-passe registado (${meta.ip || 'ip desconhecido'}).`,
    );

    return exposeResetLink ? { ...genericMessage, resetUrl } : genericMessage;
  }

  async resetPassword(
    dto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    const tokenHash = this.hashResetToken(dto.token);
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, status: true } } },
    });

    if (
      !record ||
      record.usedAt ||
      record.expiresAt.getTime() <= Date.now() ||
      record.user.status !== UserStatus.ACTIVE
    ) {
      throw new BadRequestException(
        'O link de reposição é inválido ou expirou. Pede um novo link.',
      );
    }

    const passwordHash = await hash(dto.password, BCRYPT_ROUNDS);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, passwordChangedAt: now },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      this.prisma.passwordResetToken.updateMany({
        where: { userId: record.userId, usedAt: null },
        data: { usedAt: now },
      }),
      this.prisma.session.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);

    this.logger.log(`Palavra-passe redefinida para o utilizador ${record.userId}.`);
    return {
      message:
        'A tua palavra-passe foi redefinida. Já podes iniciar sessão com as novas credenciais.',
    };
  }

  async listSessions(
    userId: string,
    currentRawToken: string | undefined,
  ): Promise<{
    sessions: Array<{
      id: string;
      createdAt: Date;
      expiresAt: Date;
      ipAddress: string | null;
      userAgent: string | null;
      current: boolean;
    }>;
  }> {
    const currentHash = currentRawToken
      ? this.hashRefreshToken(currentRawToken)
      : null;

    const sessions = await this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return {
      sessions: sessions.map((session) => ({
        id: session.id,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
        ipAddress: session.ipAddress,
        userAgent: session.userAgent,
        current: currentHash !== null && session.tokenHash === currentHash,
      })),
    };
  }

  async revokeSession(
    userId: string,
    sessionId: string,
    currentRawToken: string | undefined,
  ): Promise<{ message: string }> {
    // A procura combina sempre o id da sessão com o utilizador autenticado.
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId, userId, revokedAt: null },
      select: { id: true, tokenHash: true },
    });

    if (!session) {
      throw new NotFoundException('Sessão não encontrada.');
    }

    const currentHash = currentRawToken
      ? this.hashRefreshToken(currentRawToken)
      : null;

    if (currentHash && session.tokenHash === currentHash) {
      throw new BadRequestException(
        'Para terminar a sessão atual, usa a opção Sair.',
      );
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    return { message: 'Sessão encerrada.' };
  }

  verifyAccessToken(token: string): Promise<{ sub: string; email: string }> {
    return this.jwt.verifyAsync<{ sub: string; email: string }>(token, {
      secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
  }

  private async issueTokens(
    userId: string,
    email: string,
    remember: boolean,
    meta: RequestMeta,
  ): Promise<SessionTokens> {
    const session = await this.createSession(userId, remember, meta);
    const accessToken = await this.signAccessToken(userId, email);
    return {
      accessToken,
      refreshToken: session.refreshToken,
      persistent: remember,
      refreshExpiresAt: session.expiresAt,
    };
  }

  private async createSession(
    userId: string,
    remember: boolean,
    meta: RequestMeta,
  ): Promise<{ refreshToken: string; expiresAt: Date }> {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(
      Date.now() + (remember ? REMEMBER_TTL_MS : SHORT_TTL_MS),
    );

    await this.prisma.session.create({
      data: {
        userId,
        tokenHash: this.hashRefreshToken(refreshToken),
        expiresAt,
        ipAddress: meta.ip ? meta.ip.slice(0, 64) : null,
        userAgent: meta.userAgent ? meta.userAgent.slice(0, 300) : null,
      },
    });

    return { refreshToken, expiresAt };
  }

  private async rotateSession(
    previousSessionId: string,
    userId: string,
    email: string,
    remember: boolean,
    meta: RequestMeta,
  ): Promise<SessionTokens> {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(
      Date.now() + (remember ? REMEMBER_TTL_MS : SHORT_TTL_MS),
    );
    const accessToken = await this.signAccessToken(userId, email);

    // Atomic claim: only one request can rotate a given session. If another
    // request already rotated it between read and write, fail without creating
    // an extra orphan session.
    const claimed = await this.prisma.session.updateMany({
      where: { id: previousSessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new UnauthorizedException(
        'Sessão inválida. Inicia sessão novamente.',
      );
    }

    await this.prisma.session.create({
      data: {
        userId,
        tokenHash: this.hashRefreshToken(refreshToken),
        expiresAt,
        ipAddress: meta.ip ? meta.ip.slice(0, 64) : null,
        userAgent: meta.userAgent ? meta.userAgent.slice(0, 300) : null,
      },
    });

    return {
      accessToken,
      refreshToken,
      persistent: remember,
      refreshExpiresAt: expiresAt,
    };
  }

  private signAccessToken(userId: string, email: string): Promise<string> {
    const ttl = Number(
      this.config.get<string>('JWT_ACCESS_TTL_SECONDS', '900'),
    );

    return this.jwt.signAsync(
      { sub: userId, email, typ: 'access' },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: ttl,
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      },
    );
  }

  private hashRefreshToken(rawToken: string): string {
    return createHmac(
      'sha256',
      this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
    )
      .update(rawToken)
      .digest('hex');
  }

  private hashResetToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }
}
