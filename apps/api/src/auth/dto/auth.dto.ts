import { Transform } from 'class-transformer';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountMode } from '@prisma/client';

const PASSWORD_PATTERN = /^(?=.*[A-Za-zÀ-ÿ])(?=.*\d).+$/;
const PASSWORD_MESSAGE =
  'A palavra-passe deve ter entre 8 e 72 caracteres e incluir letras e números.';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const normalizeEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @ApiProperty({ example: 'Ana Manuel' })
  @Transform(trim)
  @IsString({ message: 'Indica o teu nome.' })
  @Length(2, 80, { message: 'O nome deve ter entre 2 e 80 caracteres.' })
  name: string;

  @ApiProperty({ example: 'ana@exemplo.ao' })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduz um email válido.' })
  @MaxLength(254, { message: 'O email é demasiado longo.' })
  email: string;

  @ApiProperty({ example: 'segredo123' })
  @IsString({ message: 'Indica a tua palavra-passe.' })
  @Length(8, 72, { message: PASSWORD_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_MESSAGE })
  password: string;

  @ApiPropertyOptional({ enum: AccountMode, example: AccountMode.GENERAL })
  @IsOptional()
  @IsEnum(AccountMode, { message: 'Seleciona um tipo de conta válido.' })
  accountMode?: AccountMode;

  @ApiProperty({ example: true })
  @IsBoolean({ message: 'Confirma a aceitação dos termos.' })
  @Equals(true, {
    message: 'Aceita os termos e a política de privacidade para continuares.',
  })
  acceptTerms: boolean;
}

export class LoginDto {
  @ApiProperty({ example: 'ana@exemplo.ao' })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduz um email válido.' })
  email: string;

  @ApiProperty({ example: 'segredo123' })
  @IsString({ message: 'Introduz a tua palavra-passe.' })
  @Length(1, 72, { message: 'Introduz a tua palavra-passe.' })
  password: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean({ message: 'O valor de manter sessão é inválido.' })
  remember?: boolean;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'ana@exemplo.ao' })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Introduz um email válido.' })
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token recebido no link de reposição.' })
  @IsString({ message: 'O token é obrigatório.' })
  @Length(32, 128, { message: 'O token é inválido.' })
  token: string;

  @ApiProperty({ example: 'novosegredo123' })
  @IsString({ message: 'Indica a nova palavra-passe.' })
  @Length(8, 72, { message: PASSWORD_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_MESSAGE })
  password: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'segredo123' })
  @IsString({ message: 'Indica a palavra-passe atual.' })
  @Length(1, 72, { message: 'Indica a palavra-passe atual.' })
  currentPassword: string;

  @ApiProperty({ example: 'novosegredo123' })
  @IsString({ message: 'Indica a nova palavra-passe.' })
  @Length(8, 72, { message: PASSWORD_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_MESSAGE })
  newPassword: string;
}

export class UpdateProfileDto {
  @ApiProperty({ example: 'Ana Manuel' })
  @Transform(trim)
  @IsString({ message: 'Indica o teu nome.' })
  @Length(2, 80, { message: 'O nome deve ter entre 2 e 80 caracteres.' })
  name: string;

  @ApiPropertyOptional({ enum: AccountMode, example: AccountMode.GENERAL })
  @IsOptional()
  @IsEnum(AccountMode, { message: 'Seleciona um tipo de conta válido.' })
  accountMode?: AccountMode;

  @ApiPropertyOptional({ example: 'https://...' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  @ApiPropertyOptional({ example: 'Criadora de conteúdos digitais.' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(280)
  bio?: string;

  @ApiPropertyOptional({ example: '+244 9xx xxx xxx' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(40)
  phone?: string;

  @ApiPropertyOptional({ example: 'Luanda' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(80)
  city?: string;
}
