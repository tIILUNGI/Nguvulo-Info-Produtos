import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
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
import { PaymentMethod } from '@prisma/client';

const PHONE_MESSAGE =
  'Introduz um número de telefone angolano válido com 9 dígitos, começando por 9.';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const normalizePhone = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') {
    return value;
  }
  const digits = value.replace(/[\s-]+/g, '').replace(/^\+244/, '');
  return digits.length === 0 ? undefined : digits;
};

const normalizeSlug = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class OrderItemDto {
  @ApiProperty({ example: 'marketing-digital' })
  @Transform(normalizeSlug)
  @IsString({ message: 'O produto indicado é inválido.' })
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'O produto indicado é inválido.',
  })
  @Length(2, 80, { message: 'O produto indicado é inválido.' })
  slug: string;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'A quantidade deve ser um número inteiro.' })
  @Min(1, { message: 'A quantidade mínima é 1 unidade.' })
  @Max(10, { message: 'A quantidade máxima é 10 unidades por produto.' })
  quantity: number;
}

export class DeliveryDto {
  @ApiProperty({ example: 'Ana Silva' })
  @Transform(trim)
  @IsString({ message: 'Indica o nome do destinatário.' })
  @Length(2, 120, { message: 'O nome do destinatário deve ter entre 2 e 120 caracteres.' })
  fullName: string;

  @ApiProperty({ example: '923456789' })
  @Transform(normalizePhone)
  @Matches(/^9\d{8}$/, { message: PHONE_MESSAGE })
  phone: string;

  @ApiProperty({ example: 'Luanda' })
  @Transform(trim)
  @IsString({ message: 'Indica a província.' })
  @Length(2, 80, { message: 'A província deve ter entre 2 e 80 caracteres.' })
  province: string;

  @ApiProperty({ example: 'Talatona' })
  @Transform(trim)
  @IsString({ message: 'Indica o município ou cidade.' })
  @Length(2, 80, { message: 'O município ou cidade deve ter entre 2 e 80 caracteres.' })
  city: string;

  @ApiProperty({ example: 'Rua 12, Condomínio Jardim, Casa 4' })
  @Transform(trim)
  @IsString({ message: 'Indica o endereço de entrega.' })
  @Length(5, 180, { message: 'O endereço de entrega deve ter entre 5 e 180 caracteres.' })
  address1: string;

  @ApiPropertyOptional({ example: 'Perto do supermercado X, portão azul.' })
  @Transform(trim)
  @IsOptional()
  @IsString({ message: 'A referência é inválida.' })
  @MaxLength(140, { message: 'A referência não pode ter mais de 140 caracteres.' })
  address2?: string;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemDto] })
  @IsArray({ message: 'Adiciona pelo menos um produto ao carrinho.' })
  @ArrayMinSize(1, { message: 'Adiciona pelo menos um produto ao carrinho.' })
  @ArrayMaxSize(20, {
    message: 'Uma encomenda não pode ter mais de 20 linhas de produtos.',
  })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.MULTICAIXA_EXPRESS })
  @IsEnum(PaymentMethod, { message: 'Seleciona um método de pagamento válido.' })
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ example: '923456789' })
  @Transform(normalizePhone)
  @IsOptional()
  @Matches(/^9\d{8}$/, { message: PHONE_MESSAGE })
  customerPhone?: string;

  @ApiPropertyOptional({ type: () => DeliveryDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery?: DeliveryDto;

  @ApiPropertyOptional({
    example: 'Entregar no bairro Talatona, depois das 17h.',
    maxLength: 280,
  })
  @Transform(trim)
  @IsOptional()
  @IsString({ message: 'As notas da encomenda são inválidas.' })
  @MaxLength(280, {
    message: 'As notas da encomenda não podem ter mais de 280 caracteres.',
  })
  notes?: string;
}
