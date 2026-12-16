import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService, type SessionTokens } from './auth.service.js';
import {
  REFRESH_COOKIE,
  clearAuthCookies,
  readCookie,
  setAuthCookies,
} from './cookies.js';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  UpdateProfileDto,
} from './dto/auth.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import {
  CurrentUser,
  RateLimit,
  RateLimitGuard,
  getClientIp,
  type AuthenticatedUser,
} from './rate-limit.js';

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

function requestMeta(request: Request) {
  const userAgent = request.headers['user-agent'];
  return {
    ip: getClientIp(request),
    userAgent: typeof userAgent === 'string' ? userAgent : null,
  };
}

@ApiTags('Autenticação')
@ApiBearerAuth()
@Controller('auth')
@UseGuards(RateLimitGuard)
export class AuthController {
  private readonly secureCookies: boolean;
  private readonly accessTtlSeconds: number;

  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {
    this.secureCookies = this.config.get<string>('NODE_ENV') === 'production';
    this.accessTtlSeconds = Number(
      this.config.get<string>('JWT_ACCESS_TTL_SECONDS', '900'),
    );
  }

  @Post('register')
  @RateLimit({ name: 'auth-register', limit: 10, windowMs: HOUR_MS })
  @ApiOperation({ summary: 'Criar uma conta de consumidor e iniciar sessão' })
  @ApiCreatedResponse({ description: 'Conta criada e sessão iniciada.' })
  @ApiConflictResponse({ description: 'Já existe uma conta com este email.' })
  @ApiBadRequestResponse({ description: 'Dados de registo inválidos.' })
  @ApiTooManyRequestsResponse({ description: 'Demasiadas tentativas.' })
  async register(
    @Body() dto: RegisterDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.register(dto, requestMeta(request));
    this.applySession(response, result.tokens);
    return { user: result.user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'auth-login', limit: 20, windowMs: 5 * MINUTE_MS })
  @ApiOperation({ summary: 'Iniciar sessão com email e palavra-passe' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ description: 'Sessão iniciada.' })
  @ApiUnauthorizedResponse({ description: 'Credenciais inválidas.' })
  @ApiTooManyRequestsResponse({
    description: 'Demasiadas tentativas falhadas. Tenta mais tarde.',
  })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(dto, requestMeta(request));
    this.applySession(response, result.tokens);
    return { user: result.user };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'auth-refresh', limit: 60, windowMs: 5 * MINUTE_MS })
  @ApiOperation({ summary: 'Renovar a sessão com o cookie de atualização' })
  @ApiOkResponse({ description: 'Sessão renovada.' })
  @ApiUnauthorizedResponse({ description: 'Sessão inválida ou expirada.' })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const rawToken = readCookie(request, REFRESH_COOKIE);
    try {
      const result = await this.auth.refresh(rawToken, requestMeta(request));
      this.applySession(response, result.tokens);
      return { user: result.user };
    } catch (error) {
      clearAuthCookies(response, this.secureCookies);
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Terminar a sessão atual' })
  @ApiOkResponse({ description: 'Sessão terminada.' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.logout(readCookie(request, REFRESH_COOKIE));
    clearAuthCookies(response, this.secureCookies);
    return result;
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'auth-forgot', limit: 6, windowMs: 15 * MINUTE_MS })
  @ApiOperation({ summary: 'Pedir um link de reposição de palavra-passe' })
  @ApiOkResponse({
    description:
      'Resposta genérica. Em desenvolvimento inclui o link de reposição.',
  })
  @ApiTooManyRequestsResponse({ description: 'Demasiados pedidos.' })
  forgotPassword(@Body() dto: ForgotPasswordDto, @Req() request: Request) {
    return this.auth.forgotPassword(dto, requestMeta(request));
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @RateLimit({ name: 'auth-reset', limit: 10, windowMs: 15 * MINUTE_MS })
  @ApiOperation({ summary: 'Redefinir a palavra-passe com um token válido' })
  @ApiOkResponse({ description: 'Palavra-passe redefinida.' })
  @ApiBadRequestResponse({ description: 'Token inválido ou expirado.' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Perfil do utilizador autenticado' })
  @ApiOkResponse({ description: 'Perfil e estado da conta.' })
  @ApiUnauthorizedResponse({ description: 'Sessão inválida.' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.auth.me(user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Atualizar o nome do utilizador autenticado' })
  @ApiOkResponse({ description: 'Perfil atualizado.' })
  updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.auth.updateProfile(user.id, dto);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @RateLimit({ name: 'auth-change-password', limit: 10, windowMs: 15 * MINUTE_MS })
  @ApiOperation({ summary: 'Alterar a palavra-passe do utilizador autenticado' })
  @ApiOkResponse({ description: 'Palavra-passe atualizada.' })
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @Req() request: Request,
  ) {
    return this.auth.changePassword(
      user.id,
      dto,
      readCookie(request, REFRESH_COOKIE),
    );
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Listar as sessões ativas do utilizador autenticado' })
  @ApiOkResponse({ description: 'Sessões ativas.' })
  listSessions(
    @CurrentUser() user: AuthenticatedUser,
    @Req() request: Request,
  ) {
    return this.auth.listSessions(user.id, readCookie(request, REFRESH_COOKIE));
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @RateLimit({ name: 'auth-revoke-session', limit: 30, windowMs: 15 * MINUTE_MS })
  @ApiOperation({
    summary: 'Encerrar uma sessão do próprio utilizador autenticado',
  })
  @ApiOkResponse({ description: 'Sessão encerrada.' })
  @ApiNotFoundResponse({
    description: 'Sessão inexistente ou pertencente a outro utilizador.',
  })
  revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) sessionId: string,
    @Req() request: Request,
  ) {
    return this.auth.revokeSession(
      user.id,
      sessionId,
      readCookie(request, REFRESH_COOKIE),
    );
  }

  private applySession(response: Response, tokens: SessionTokens): void {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Pragma', 'no-cache');
    setAuthCookies(response, tokens, {
      secure: this.secureCookies,
      accessMaxAgeMs: this.accessTtlSeconds * 1000,
      refreshMaxAgeMs: Math.max(
        1000,
        tokens.refreshExpiresAt.getTime() - Date.now(),
      ),
      persistent: tokens.persistent,
    });
    // O token de acesso também fica disponível para clientes de API autenticados por Bearer.
    response.setHeader('X-Auth-Mode', 'cookie');
  }
}
