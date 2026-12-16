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
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  CurrentUser,
  RateLimit,
  RateLimitGuard,
  type AuthenticatedUser,
} from '../auth/rate-limit.js';
import { CommerceService } from './commerce.service.js';
import { CreateOrderDto } from './dto/order.dto.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';

const MINUTE_MS = 60 * 1000;

@ApiTags('Catálogo')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly commerce: CommerceService) {}

  @Get('products')
  @ApiOperation({ summary: 'Listar os produtos publicados no catálogo' })
  @ApiOkResponse({ description: 'Produtos publicados.' })
  listProducts() {
    return this.commerce.listCatalog();
  }

  @Get('categories')
  @ApiOperation({ summary: 'Listar categorias' })
  listCategories() {
    return this.commerce.listCategories();
  }

  @Get('products/:slug')
  @ApiOperation({ summary: 'Obter produto publicado por slug' })
  getProduct(@Param('slug') slug: string) {
    return this.commerce.getCatalogProduct(slug);
  }
}

@ApiTags('Encomendas')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(RateLimitGuard)
export class OrdersController {
  constructor(private readonly commerce: CommerceService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  listOrders(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.listOrders(user.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @RateLimit({ name: 'orders-create', limit: 20, windowMs: 10 * MINUTE_MS })
  createOrder(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOrderDto) {
    return this.commerce.createOrder(user.id, dto);
  }

  @Get('payment-info')
  getPaymentInfo() {
    return this.commerce.getPaymentInfo();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) orderId: string,
  ) {
    return this.commerce.getOrder(orderId, user.id);
  }

  @Post(':id/pay')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @RateLimit({ name: 'orders-pay', limit: 20, windowMs: 10 * MINUTE_MS })
  payOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) orderId: string,
  ) {
    return this.commerce.payOrder(orderId, user.id);
  }
}

@ApiTags('Vendedor')
@ApiBearerAuth()
@Controller('seller')
@UseGuards(RateLimitGuard, JwtAuthGuard)
export class SellerController {
  constructor(private readonly commerce: CommerceService) {}

  @Get('summary')
  getSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.getDashboardSummary(user.id);
  }

  @Get('insights')
  getInsights() {
    return this.commerce.getMarketInsights();
  }

  @Get('sales')
  listSales(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.listMySales(user.id);
  }

  @Get('products')
  listMine(@CurrentUser() user: AuthenticatedUser, @Query('filter') filter?: string) {
    return this.commerce.listMyProducts(user.id, filter);
  }

  @Get('products/:id')
  getMine(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string,
  ) {
    return this.commerce.getMyProduct(user.id, id);
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ name: 'seller-create-product', limit: 30, windowMs: 10 * MINUTE_MS })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProductDto) {
    return this.commerce.createMyProduct(user.id, dto);
  }

  @Patch('products/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.commerce.updateMyProduct(user.id, id, dto);
  }

  @Delete('products/:id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string,
  ) {
    return this.commerce.deleteMyProduct(user.id, id);
  }

  @Post('products/:id/archive')
  @HttpCode(HttpStatus.OK)
  archive(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string,
  ) {
    return this.commerce.archiveMyProduct(user.id, id);
  }

  @Post('products/:id/restore')
  @HttpCode(HttpStatus.OK)
  restore(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 400 })) id: string,
  ) {
    return this.commerce.restoreMyProduct(user.id, id);
  }

  @Post('products/purge-trash')
  @HttpCode(HttpStatus.OK)
  purgeTrash(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.purgeTrash(user.id);
  }
}

@ApiTags('Afiliados')
@Controller('affiliate')
@UseGuards(RateLimitGuard)
export class AffiliateController {
  constructor(private readonly commerce: CommerceService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.getOrCreateAffiliate(user.id);
  }

  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  activate(@CurrentUser() user: AuthenticatedUser) {
    return this.commerce.getOrCreateAffiliate(user.id);
  }

  @Post('track/:code')
  @HttpCode(HttpStatus.OK)
  track(@Param('code') code: string) {
    return this.commerce.trackAffiliateClick(code);
  }
}
