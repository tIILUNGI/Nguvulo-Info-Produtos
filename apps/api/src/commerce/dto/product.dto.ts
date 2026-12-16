import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus, ProductType } from '@prisma/client';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

const trimOptional = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

const trimEach = ({ value }: { value: unknown }) =>
  Array.isArray(value)
    ? value.map((item) => (typeof item === 'string' ? item.trim() : item))
    : value;

const URL_PATTERN = /^(\/uploads\/[A-Za-z0-9._/-]+|https?:\/\/[^\s]+)$/;
const IMAGE_PATTERN = /^(\/images\/[A-Za-z0-9._/-]+|\/uploads\/[A-Za-z0-9._/-]+|https?:\/\/[^\s]+)$/;

export class TicketTypeDto {
  @ApiProperty({ example: 'Normal' })
  @Transform(trim)
  @IsString()
  @Length(1, 80)
  name: string;

  @ApiProperty({ example: 5000 })
  @IsNumber()
  @Min(0)
  @Max(50000000)
  priceKz: number;

  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(0)
  @Max(100000)
  quantity: number;
}

class ProductMetadataFields {
  @ApiPropertyOptional({ example: '/images/prod-design.jpg' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @Length(3, 500)
  @Matches(IMAGE_PATTERN, { message: 'A imagem indicada é inválida.' })
  image?: string;

  @ApiPropertyOptional({ example: '/uploads/1234-abcd.pdf' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(URL_PATTERN, { message: 'O ficheiro digital indicado é inválido.' })
  digitalFileUrl?: string;

  @ApiPropertyOptional({ example: 'Guia-pratico.pdf' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(180)
  digitalFileName?: string;

  @ApiPropertyOptional({ example: ['https://www.youtube.com/watch?v=abc123'] })
  @Transform(trimEach)
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  @Matches(/^https?:\/\/[^\s]+$/, { each: true, message: 'Um dos links do YouTube é inválido.' })
  youtubeLinks?: string[];

  @ApiPropertyOptional({ example: 'https://www.youtube.com/watch?v=abc123' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(/^https?:\/\/[^\s]+$/, { message: 'O link de pré-visualização é inválido.' })
  previewUrl?: string;

  @ApiPropertyOptional({ example: 'Acesso digital imediato' })
  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(180)
  delivery?: string;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000000)
  stock?: number;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  lessonsCount?: number;

  @ApiPropertyOptional({ type: [TicketTypeDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => TicketTypeDto)
  ticketTypes?: TicketTypeDto[];
}

export class CreateProductDto extends ProductMetadataFields {
  @ApiProperty({ example: 'Curso de Marketing Digital' })
  @Transform(trim)
  @IsString()
  @Length(3, 120)
  title: string;

  @ApiProperty({ example: 'Aprende marketing do zero.' })
  @Transform(trim)
  @IsString()
  @Length(10, 280)
  shortDescription: string;

  @ApiProperty({ example: 'Descrição completa do produto...' })
  @Transform(trim)
  @IsString()
  @Length(20, 5000)
  description: string;

  @ApiProperty({ enum: ProductType, example: ProductType.COURSE })
  @IsEnum(ProductType)
  type: ProductType;

  @ApiProperty({ example: 'cursos' })
  @Transform(trim)
  @IsString()
  @Length(2, 80)
  categorySlug: string;

  @ApiProperty({ example: 24900, description: 'Preço em Kz (unidade maior)' })
  @IsInt()
  @Min(0)
  @Max(50000000)
  priceKz: number;
}

export class UpdateProductDto extends ProductMetadataFields {
  @ApiPropertyOptional({ enum: ProductStatus })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiPropertyOptional()
  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(3, 120)
  title?: string;

  @ApiPropertyOptional()
  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(10, 280)
  shortDescription?: string;

  @ApiPropertyOptional()
  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(20, 5000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(50000000)
  priceKz?: number;

  @ApiPropertyOptional({ enum: ProductType })
  @IsOptional()
  @IsEnum(ProductType)
  type?: ProductType;

  @ApiPropertyOptional({ example: 'cursos' })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @Length(2, 80)
  categorySlug?: string;
}
