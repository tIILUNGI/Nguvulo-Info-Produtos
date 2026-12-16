import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  DeliveryType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  ProductStatus,
  ProductType,
} from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service.js';
import type { CreateOrderDto } from './dto/order.dto.js';
import { PAYMENT_PROVIDER, type PaymentProvider } from './payment.provider.js';

const ORDER_INCLUDE = {
  items: {
    include: {
      product: { select: { metadata: true, slug: true } },
    },
    orderBy: { createdAt: 'asc' },
  },
  payment: true,
} satisfies Prisma.OrderInclude;

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: typeof ORDER_INCLUDE;
}>;

type CatalogProduct = Prisma.ProductGetPayload<{
  include: { category: true };
}>;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  MULTICAIXA_EXPRESS: 'Multicaixa Express',
  BANK_TRANSFER: 'Transferência bancária',
};

const PRODUCT_TYPE_TITLES: Record<ProductType, string> = {
  COURSE: 'Novo curso',
  EBOOK: 'Novo e-book',
  PHYSICAL_BOOK: 'Novo livro físico',
  EVENT: 'Novo evento',
  SERVICE: 'Novo serviço',
  DIGITAL_DOWNLOAD: 'Novo download digital',
  MEMBERSHIP: 'Nova subscrição',
};

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  COURSE: 'Curso',
  EBOOK: 'E-book',
  PHYSICAL_BOOK: 'Livro físico',
  EVENT: 'Evento',
  SERVICE: 'Serviço',
  DIGITAL_DOWNLOAD: 'Download digital',
  MEMBERSHIP: 'Subscrição',
};

const CATEGORY_PRODUCT_TYPE: Record<string, ProductType> = {
  cursos: ProductType.COURSE,
  ebooks: ProductType.EBOOK,
  livros: ProductType.PHYSICAL_BOOK,
  eventos: ProductType.EVENT,
  templates: ProductType.DIGITAL_DOWNLOAD,
  software: ProductType.DIGITAL_DOWNLOAD,
  musica: ProductType.DIGITAL_DOWNLOAD,
  mentoria: ProductType.SERVICE,
  comunidades: ProductType.MEMBERSHIP,
  vouchers: ProductType.DIGITAL_DOWNLOAD,
};

function asObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function stringField(
  source: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = source[key];
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function stringArrayField(source: Record<string, unknown>, key: string): string[] {
  const value = source[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

@Injectable()
export class CommerceService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER) private readonly paymentProvider: PaymentProvider,
  ) {}

  getPaymentInfo() {
    return {
      provider: this.paymentProvider.name,
      simulated: this.paymentProvider.simulated,
      methods: Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({
        value,
        label,
      })),
    };
  }

  async listCatalog() {
    const products = await this.prisma.product.findMany({
      where: { status: ProductStatus.PUBLISHED, deletedAt: null } as any,
      include: { category: true },
      orderBy: [{ category: { name: 'asc' } }, { title: 'asc' }],
    });

    return { products: products.map((product) => this.serializeCatalogProduct(product)) };
  }

  async getCatalogProduct(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, status: ProductStatus.PUBLISHED, deletedAt: null } as any,
      include: { category: true },
    });
    if (!product) throw new NotFoundException('Produto não encontrado.');
    const metadata = asObject(product.metadata);
    const ticketTypesRaw = Array.isArray(metadata.ticketTypes) ? metadata.ticketTypes : [];
    const ticketTypes = ticketTypesRaw.filter((t:any)=>t && typeof t.name==='string').map((t:any)=>({name:String(t.name), priceKz:Number(t.priceKz)||0, quantity:Number(t.quantity)||0}));
    return { product: { ...this.serializeCatalogProduct(product), description: product.description, shortDescription: product.shortDescription, digitalFileName: stringField(metadata,'digitalFileName','') || null, youtubeLinks: stringArrayField(metadata,'youtubeLinks'), stock: typeof metadata.stock === 'number' ? metadata.stock : null, ticketTypes } };
  }

  async createOrder(userId: string, dto: CreateOrderDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, displayName: true, email: true, status: true },
    });

    if (!user) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      if (quantities.has(item.slug)) {
        throw new BadRequestException('Há produtos repetidos na encomenda.');
      }
      quantities.set(item.slug, item.quantity);
    }

    const phone = dto.customerPhone?.trim() || null;
    if (dto.paymentMethod === PaymentMethod.MULTICAIXA_EXPRESS && !phone) {
      throw new BadRequestException(
        'Indica o número Multicaixa Express para concluir o pagamento.',
      );
    }

    const products = await this.prisma.product.findMany({
      where: {
        slug: { in: [...quantities.keys()] },
        status: ProductStatus.PUBLISHED,
        deletedAt: null,
      },
    });
    const productBySlug = new Map(products.map((product) => [product.slug, product]));

    if (productBySlug.size !== quantities.size) {
      throw new BadRequestException(
        'Um ou mais produtos já não estão disponíveis. Atualiza o carrinho e tenta novamente.',
      );
    }

    const items = [...quantities.entries()].map(([slug, quantity]) => {
      const product = productBySlug.get(slug);
      if (!product) {
        throw new BadRequestException(
          'Um ou mais produtos já não estão disponíveis. Atualiza o carrinho e tenta novamente.',
        );
      }
      const metadata = asObject(product.metadata);
      return {
        productId: product.id,
        productSlug: product.slug,
        title: product.title,
        productType: product.type,
        typeLabel: stringField(
          metadata,
          'typeLabel',
          product.shortDescription ?? 'Produto digital',
        ),
        unitPriceMinor: product.priceMinor,
        quantity,
        lineTotalMinor: product.priceMinor * quantity,
      };
    });

    const subtotalMinor = items.reduce((total, item) => total + item.lineTotalMinor, 0);
    if (subtotalMinor <= 0 || subtotalMinor > 2_000_000_000) {
      throw new BadRequestException('O total da encomenda é inválido.');
    }

    const hasPhysicalItems = items.some((item) => item.productType === ProductType.PHYSICAL_BOOK);
    const deliveryType = hasPhysicalItems ? DeliveryType.PHYSICAL_DELIVERY : DeliveryType.DIGITAL;

    if (hasPhysicalItems) {
      const delivery = dto.delivery;
      if (
        !delivery?.fullName ||
        !delivery?.phone ||
        !delivery?.province ||
        !delivery?.city ||
        !delivery?.address1
      ) {
        throw new BadRequestException(
          'Indica os dados de entrega para concluir a encomenda.',
        );
      }
    }

    const delivery = hasPhysicalItems ? dto.delivery : undefined;
    const orderNumber = await this.generateOrderNumber();
    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        paymentMethod: dto.paymentMethod,
        deliveryType,
        subtotalMinor,
        totalMinor: subtotalMinor,
        customerName: user.displayName,
        customerEmail: user.email,
        customerPhone: phone,
        deliveryName: delivery?.fullName?.trim() || null,
        deliveryPhone: delivery?.phone || null,
        deliveryProvince: delivery?.province?.trim() || null,
        deliveryCity: delivery?.city?.trim() || null,
        deliveryAddress1: delivery?.address1?.trim() || null,
        deliveryAddress2: delivery?.address2?.trim() || null,
        notes: dto.notes?.trim() || null,
        items: { create: items },
        payment: {
          create: {
            provider: this.paymentProvider.name,
            method: dto.paymentMethod,
            amountMinor: subtotalMinor,
            currency: 'AOA',
          },
        },
      },
      include: ORDER_INCLUDE,
    });

    return { order: this.serializeOrder(order) };
  }

  async payOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: ORDER_INCLUDE,
    });

    if (!order) {
      throw new NotFoundException('Encomenda não encontrada.');
    }

    if (order.status === OrderStatus.PAID) {
      throw new ConflictException('Esta encomenda já foi paga.');
    }

    if (order.status !== OrderStatus.PENDING_PAYMENT || !order.payment) {
      throw new ConflictException('Esta encomenda não pode ser paga.');
    }

    if (order.paymentMethod === PaymentMethod.MULTICAIXA_EXPRESS && !order.customerPhone) {
      throw new BadRequestException(
        'Indica o número Multicaixa Express para concluir o pagamento.',
      );
    }

    const result = await this.paymentProvider.charge({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amountMinor: order.totalMinor,
      currency: order.currency,
      method: order.paymentMethod,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
    });

    if (result.status !== 'PAID') {
      await this.prisma.payment.update({
        where: { orderId: order.id },
        data: { status: PaymentStatus.FAILED },
      });
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          error: 'Payment Required',
          message:
            'Não foi possível confirmar o pagamento. Tenta novamente ou escolhe outro método.',
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    const paidAt = result.paidAt;
    const updated = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({
        where: { id: order.id, status: OrderStatus.PENDING_PAYMENT },
        data: { status: OrderStatus.PAID, paidAt },
      });

      if (claimed.count === 0) {
        throw new ConflictException('Esta encomenda já foi paga.');
      }

      await tx.payment.update({
        where: { orderId: order.id },
        data: {
          status: PaymentStatus.PAID,
          reference: result.reference,
          paidAt,
        },
      });

      return tx.order.findUniqueOrThrow({
        where: { id: order.id },
        include: ORDER_INCLUDE,
      });
    });

    return { order: this.serializeOrder(updated) };
  }

  async listOrders(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: ORDER_INCLUDE,
      orderBy: { placedAt: 'desc' },
    });

    return { orders: orders.map((order) => this.serializeOrder(order)) };
  }

  async getOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: ORDER_INCLUDE,
    });

    if (!order) {
      throw new NotFoundException('Encomenda não encontrada.');
    }

    return { order: this.serializeOrder(order) };
  }

  private async generateOrderNumber(): Promise<string> {
    const now = new Date();
    const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(
      2,
      '0',
    )}${String(now.getUTCDate()).padStart(2, '0')}`;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const suffix = randomBytes(4).toString('hex').toUpperCase();
      const candidate = `NGV-${stamp}-${suffix}`;
      const existing = await this.prisma.order.findUnique({
        where: { orderNumber: candidate },
        select: { id: true },
      });
      if (!existing) {
        return candidate;
      }
    }

    throw new Error('Não foi possível gerar uma referência de encomenda.');
  }

  private serializeCatalogProduct(product: CatalogProduct) {
    const metadata = asObject(product.metadata);
    return {
      id: product.id,
      slug: product.slug,
      title: product.title,
      type: product.type,
      typeLabel: stringField(
        metadata,
        'typeLabel',
        product.shortDescription ?? 'Produto digital',
      ),
      priceMinor: product.priceMinor,
      currency: product.currency,
      category: { slug: product.category.slug, name: product.category.name },
      image: stringField(metadata, 'image', '/images/prod-design.jpg'),
      seller: stringField(metadata, 'seller', 'NGuvulo'),
      delivery: stringField(metadata, 'delivery', 'Entrega digital'),
      includes: stringArrayField(metadata, 'includes'),
      description: product.description || '',
      shortDescription: product.shortDescription || '',
    };
  }

  private serializeOrder(order: OrderWithRelations) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentMethodLabel: PAYMENT_METHOD_LABELS[order.paymentMethod],
      deliveryType: order.deliveryType,
      currency: order.currency,
      subtotalMinor: order.subtotalMinor,
      totalMinor: order.totalMinor,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      delivery:
        order.deliveryType === 'PHYSICAL_DELIVERY'
          ? {
              name: order.deliveryName,
              phone: order.deliveryPhone,
              province: order.deliveryProvince,
              city: order.deliveryCity,
              address1: order.deliveryAddress1,
              address2: order.deliveryAddress2,
            }
          : null,
      notes: order.notes,
      placedAt: order.placedAt,
      paidAt: order.paidAt,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
      payment: order.payment
        ? {
            provider: order.payment.provider,
            simulated: order.payment.provider === 'demo',
            status: order.payment.status,
            reference: order.payment.reference,
            amountMinor: order.payment.amountMinor,
            currency: order.payment.currency,
            paidAt: order.payment.paidAt,
          }
        : null,
      items: order.items.map((item) => {
        const metadata = asObject(item.product.metadata);
        const paid = order.status === 'PAID';
        const digitalFileUrl = stringField(metadata, 'digitalFileUrl', '') || null;
        const youtubeLinks = stringArrayField(metadata, 'youtubeLinks');
        const previewUrl = stringField(metadata, 'previewUrl', '') || null;
        return {
          id: item.id,
          slug: item.productSlug,
          title: item.title,
          productType: item.productType,
          typeLabel: item.typeLabel,
          unitPriceMinor: item.unitPriceMinor,
          quantity: item.quantity,
          lineTotalMinor: item.lineTotalMinor,
          image: stringField(metadata, 'image', '/images/prod-design.jpg'),
          seller: stringField(metadata, 'seller', 'NGuvulo'),
          delivery: stringField(metadata, 'delivery', 'Entrega digital'),
          includes: stringArrayField(metadata, 'includes'),
          digitalFileUrl: paid ? digitalFileUrl : null,
          digitalFileName: paid ? (stringField(metadata, 'digitalFileName', '') || null) : null,
          youtubeLinks: paid ? youtubeLinks : [],
          previewUrl: paid ? previewUrl : null,
        };
      }),
    };
  }
  async listCategories() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    });
    return { categories };
  }

  async getDashboardSummary(userId: string) {
    const [orders, products, affiliate] = await Promise.all([
      this.prisma.order.findMany({ where: { userId }, select: { id: true, status: true, totalMinor: true } }),
      this.prisma.product.findMany({ where: { creatorId: userId, deletedAt: null } as any, select: { id: true, status: true } }),
      this.prisma.affiliateProfile.findUnique({ where: { userId } }),
    ]);
    const paidOrders = orders.filter((o) => o.status === 'PAID');
    return {
      summary: {
        ordersCount: orders.length,
        paidOrdersCount: paidOrders.length,
        totalSpentMinor: paidOrders.reduce((sum, o) => sum + o.totalMinor, 0),
        productsCount: products.length,
        publishedProductsCount: products.filter((p) => p.status === 'PUBLISHED').length,
        affiliateActive: !!affiliate?.isActive,
        affiliateCode: affiliate?.code ?? null,
      },
    };
  }

  async getMarketInsights() {
    const [items, publishedProducts, categories, paidOrdersCount] = await Promise.all([
      this.prisma.orderItem.findMany({
        where: { order: { status: OrderStatus.PAID } },
        select: {
          productId: true,
          quantity: true,
          unitPriceMinor: true,
          lineTotalMinor: true,
          product: {
            select: {
              id: true,
              slug: true,
              title: true,
              type: true,
              status: true,
              deletedAt: true,
              priceMinor: true,
              metadata: true,
              category: { select: { slug: true, name: true } },
              creator: { select: { displayName: true } },
            },
          },
        },
      }),
      this.prisma.product.findMany({
        where: { status: ProductStatus.PUBLISHED, deletedAt: null } as any,
        select: {
          id: true,
          priceMinor: true,
          category: { select: { slug: true } },
        },
      }),
      this.prisma.category.findMany({
        select: { slug: true, name: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.order.count({ where: { status: OrderStatus.PAID } }),
    ]);

    const productAgg = new Map<
      string,
      {
        productId: string;
        slug: string;
        title: string;
        type: ProductType;
        typeLabel: string;
        image: string;
        seller: string;
        priceMinor: number;
        unitsSold: number;
        ordersCount: number;
        revenueMinor: number;
      }
    >();
    const sellerAgg = new Map<
      string,
      { seller: string; unitsSold: number; ordersCount: number; revenueMinor: number }
    >();
    const categoryDemand = new Map<
      string,
      { unitsSold: number; revenueMinor: number; priceWeighted: number }
    >();
    let unitsSold = 0;

    for (const item of items) {
      const product = item.product;
      if (!product) {
        continue;
      }
      const metadata = asObject(product.metadata);
      const seller = stringField(metadata, 'seller', product.creator?.displayName || 'NGuvulo');
      unitsSold += item.quantity;

      const categoryKey = product.category?.slug;
      if (categoryKey) {
        const demand = categoryDemand.get(categoryKey) ?? {
          unitsSold: 0,
          revenueMinor: 0,
          priceWeighted: 0,
        };
        demand.unitsSold += item.quantity;
        demand.revenueMinor += item.lineTotalMinor;
        demand.priceWeighted += item.unitPriceMinor * item.quantity;
        categoryDemand.set(categoryKey, demand);
      }

      if (product.status !== ProductStatus.PUBLISHED || (product as any).deletedAt) {
        continue;
      }

      const productEntry = productAgg.get(product.id) ?? {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        type: product.type,
        typeLabel: stringField(
          metadata,
          'typeLabel',
          PRODUCT_TYPE_LABELS[product.type] ?? product.type,
        ),
        image: stringField(metadata, 'image', '/images/prod-design.jpg'),
        seller,
        priceMinor: product.priceMinor,
        unitsSold: 0,
        ordersCount: 0,
        revenueMinor: 0,
      };
      productEntry.unitsSold += item.quantity;
      productEntry.ordersCount += 1;
      productEntry.revenueMinor += item.lineTotalMinor;
      productAgg.set(product.id, productEntry);

      const sellerKey = seller.trim().toLowerCase();
      const sellerEntry = sellerAgg.get(sellerKey) ?? {
        seller: seller.trim(),
        unitsSold: 0,
        ordersCount: 0,
        revenueMinor: 0,
      };
      sellerEntry.unitsSold += item.quantity;
      sellerEntry.ordersCount += 1;
      sellerEntry.revenueMinor += item.lineTotalMinor;
      sellerAgg.set(sellerKey, sellerEntry);
    }

    const topProducts = [...productAgg.values()]
      .sort(
        (a, b) =>
          b.unitsSold - a.unitsSold ||
          b.revenueMinor - a.revenueMinor ||
          a.title.localeCompare(b.title),
      )
      .slice(0, 5)
      .map((product, index) => ({ ...product, rank: index + 1 }));

    const topSellers = [...sellerAgg.values()]
      .sort(
        (a, b) =>
          b.unitsSold - a.unitsSold ||
          b.ordersCount - a.ordersCount ||
          b.revenueMinor - a.revenueMinor ||
          a.seller.localeCompare(b.seller),
      )
      .slice(0, 5)
      .map((seller, index) => ({ ...seller, rank: index + 1 }));

    const publishedByCategory = new Map<string, number>();
    const priceSumByCategory = new Map<string, { sum: number; count: number }>();
    for (const product of publishedProducts) {
      const slug = product.category?.slug;
      if (!slug) continue;
      publishedByCategory.set(slug, (publishedByCategory.get(slug) ?? 0) + 1);
      const price = priceSumByCategory.get(slug) ?? { sum: 0, count: 0 };
      price.sum += product.priceMinor;
      price.count += 1;
      priceSumByCategory.set(slug, price);
    }

    const suggestionCandidates = categories.map((category) => {
      const demand = categoryDemand.get(category.slug);
      const demandUnits = demand?.unitsSold ?? 0;
      const supplyCount = publishedByCategory.get(category.slug) ?? 0;
      const priceStats = priceSumByCategory.get(category.slug);
      const averagePublishedPrice =
        priceStats && priceStats.count > 0 ? priceStats.sum / priceStats.count : 0;
      const suggestedPriceMinor =
        demand && demand.unitsSold > 0
          ? Math.round(demand.priceWeighted / demand.unitsSold)
          : Math.round(averagePublishedPrice);
      const type = CATEGORY_PRODUCT_TYPE[category.slug] ?? ProductType.DIGITAL_DOWNLOAD;
      const score = demandUnits * 10 - supplyCount;
      return {
        categorySlug: category.slug,
        categoryName: category.name,
        type,
        typeLabel: PRODUCT_TYPE_LABELS[type],
        title: PRODUCT_TYPE_TITLES[type],
        reason:
          demandUnits > 0
            ? `${demandUnits} ${demandUnits === 1 ? 'unidade vendida' : 'unidades vendidas'} e ${supplyCount} ${supplyCount === 1 ? 'produto publicado' : 'produtos publicados'} nesta categoria.`
            : supplyCount === 0
              ? 'Categoria ainda sem produtos publicados.'
              : `Categoria com ${supplyCount} ${supplyCount === 1 ? 'produto publicado' : 'produtos publicados'} e espaço para novas propostas.`,
        demandUnits,
        supplyCount,
        suggestedPriceMinor,
        score,
      };
    });

    const suggestions = suggestionCandidates
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.demandUnits - a.demandUnits ||
          a.supplyCount - b.supplyCount ||
          a.categoryName.localeCompare(b.categoryName),
      )
      .slice(0, 4)
      .map(({ score: _score, ...suggestion }) => suggestion);

    return {
      insights: {
        topProducts,
        topSellers,
        suggestions,
        stats: {
          paidOrdersCount,
          unitsSold,
          activeSellers: sellerAgg.size,
        },
      },
    };
  }

  private async purgeOldDeletedProducts(userId: string) {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    await this.prisma.product.deleteMany({ where: { creatorId: userId, deletedAt: { lt: cutoff } } as any }).catch(() => null);
  }

  async listMyProducts(userId: string, filter?: string) {
    await this.purgeOldDeletedProducts(userId);
    const where: any = { creatorId: userId };
    if (filter === 'archived') {
      where.status = ProductStatus.ARCHIVED;
      where.deletedAt = null;
    } else if (filter === 'trash') {
      where.deletedAt = { not: null };
    } else {
      where.deletedAt = null;
      where.status = { not: ProductStatus.ARCHIVED };
    }
    const products = await this.prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return {
      products: products.map((product: any) => ({
        id: product.id,
        slug: product.slug,
        title: product.title,
        type: product.type,
        status: product.status,
        priceMinor: product.priceMinor,
        currency: product.currency,
        shortDescription: product.shortDescription,
        description: product.description,
        image: (asObject(product.metadata).image as string) || '/images/prod-design.jpg',
        category: { slug: product.category.slug, name: product.category.name },
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        deletedAt: product.deletedAt ?? null,
      })),
    };
  }

  async createMyProduct(userId: string, dto: any) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new UnauthorizedException('Sessão inválida.');
    const category = await this.prisma.category.findUnique({ where: { slug: dto.categorySlug } });
    if (!category) throw new BadRequestException('Categoria inválida.');

    const base = dto.title
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'produto';
    let slug = base;
    for (let i = 0; i < 20; i++) {
      const exists = await this.prisma.product.findUnique({ where: { slug } });
      if (!exists) break;
      slug = base + '-' + randomBytes(2).toString('hex');
    }

    const product = await this.prisma.product.create({
      data: (() => {
        const baseMinor = Math.max(0, Math.round(Number(dto.priceKz) * 100));
        const commissionMinor = Math.round(baseMinor * 0.1);
        const totalMinor = baseMinor + commissionMinor;
        return {
        creatorId: userId,
        categoryId: category.id,
        title: dto.title.trim(),
        slug,
        shortDescription: dto.shortDescription?.trim() || null,
        description: dto.description.trim(),
        type: dto.type,
        status: ProductStatus.PUBLISHED,
        publishedAt: new Date(),
        currency: 'AOA',
        priceMinor: totalMinor,
        metadata: {
          image: dto.image?.trim() || '/images/prod-design.jpg',
          seller: 'Vendedor NGuvulo',
          delivery: dto.delivery?.trim() || (dto.type === 'PHYSICAL_BOOK' ? 'Envio a combinar' : 'Acesso digital'),
          typeLabel: String(dto.type),
          digitalFileUrl: dto.digitalFileUrl || null,
          digitalFileName: dto.digitalFileName || null,
          youtubeLinks: Array.isArray(dto.youtubeLinks) ? dto.youtubeLinks.filter(Boolean).slice(0, 20) : [],
          previewUrl: dto.previewUrl || null,
          stock: dto.stock ?? null,
          lessonsCount: dto.lessonsCount ?? null,
          ticketTypes: Array.isArray((dto as any).ticketTypes) ? (dto as any).ticketTypes.filter((t:any)=>t && typeof t.name==='string').slice(0,20).map((t:any)=>({name:String(t.name).slice(0,80), priceKz:Math.max(0,Math.round(Number(t.priceKz)||0)), quantity:Math.max(0,Math.round(Number(t.quantity)||0))})) : [],
          basePriceMinor: baseMinor,
          commissionPercent: 10,
          commissionMinor,
          totalMinor,
        },
      };
      })(),
      include: { category: true },
    });
    return { product: { id: product.id, slug: product.slug, title: product.title, status: product.status } };
  }

  async getMyProduct(userId: string, productId: string) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, creatorId: userId }, include: { category: true } });
    if (!product) throw new NotFoundException('Produto não encontrado.');
    const metadata = asObject(product.metadata);
    return { product: { id: product.id, slug: product.slug, title: product.title, type: product.type, status: product.status, priceMinor: product.priceMinor, currency: product.currency, shortDescription: product.shortDescription, description: product.description, image: stringField(metadata,'image','/images/prod-design.jpg'), digitalFileUrl: stringField(metadata,'digitalFileUrl','') || null, digitalFileName: stringField(metadata,'digitalFileName','') || null, youtubeLinks: stringArrayField(metadata,'youtubeLinks'), previewUrl: stringField(metadata,'previewUrl','') || null, delivery: stringField(metadata,'delivery',''), category: { slug: product.category.slug, name: product.category.name }, createdAt: product.createdAt, updatedAt: product.updatedAt } };
  }

  async updateMyProduct(userId: string, productId: string, dto: any) {
    const existing = await this.prisma.product.findFirst({ where: { id: productId, creatorId: userId } });
    if (!existing) throw new NotFoundException('Produto não encontrado.');
    const data: any = {};
    if (dto.title) data.title = dto.title.trim();
    if (dto.shortDescription) data.shortDescription = dto.shortDescription.trim();
    if (dto.description) data.description = dto.description.trim();
    if (dto.priceKz !== undefined) {
      const baseMinor = Math.max(0, Math.round(Number(dto.priceKz) * 100));
      const commissionMinor = Math.round(baseMinor * 0.1);
      data.priceMinor = baseMinor + commissionMinor;
      const metadata = asObject(existing.metadata);
      data.metadata = { ...metadata, basePriceMinor: baseMinor, commissionPercent: 10, commissionMinor, totalMinor: data.priceMinor };
    }
    if (dto.type) data.type = dto.type;
    if (dto.categorySlug) {
      const category = await this.prisma.category.findUnique({ where: { slug: dto.categorySlug } });
      if (!category) throw new BadRequestException('Categoria inválida.');
      data.categoryId = category.id;
    }
    {
      const metadata = asObject(existing.metadata);
      const nextMeta = { ...metadata };
      let metaChanged = false;
      if (dto.image !== undefined) { nextMeta.image = dto.image?.trim() || '/images/prod-design.jpg'; metaChanged = true; }
      if (dto.delivery !== undefined) { nextMeta.delivery = dto.delivery?.trim() || nextMeta.delivery; metaChanged = true; }
      if (dto.digitalFileUrl !== undefined) { nextMeta.digitalFileUrl = dto.digitalFileUrl || null; metaChanged = true; }
      if (dto.digitalFileName !== undefined) { nextMeta.digitalFileName = dto.digitalFileName || null; metaChanged = true; }
      if (dto.youtubeLinks !== undefined) { nextMeta.youtubeLinks = Array.isArray(dto.youtubeLinks) ? dto.youtubeLinks.filter(Boolean).slice(0, 20) : []; metaChanged = true; }
      if (dto.previewUrl !== undefined) { nextMeta.previewUrl = dto.previewUrl || null; metaChanged = true; }
      if (dto.stock !== undefined) { nextMeta.stock = dto.stock ?? null; metaChanged = true; }
      if (dto.lessonsCount !== undefined) { nextMeta.lessonsCount = dto.lessonsCount ?? null; metaChanged = true; }
      if ((dto as any).ticketTypes !== undefined) { nextMeta.ticketTypes = Array.isArray((dto as any).ticketTypes) ? (dto as any).ticketTypes.filter((t:any)=>t && typeof t.name==='string').slice(0,20).map((t:any)=>({name:String(t.name).slice(0,80), priceKz:Math.max(0,Math.round(Number(t.priceKz)||0)), quantity:Math.max(0,Math.round(Number(t.quantity)||0))})) : []; metaChanged = true; }
      if (dto.type) { nextMeta.typeLabel = String(dto.type); metaChanged = true; }
      if (metaChanged) data.metadata = nextMeta;
    }
    if (dto.status) {
      data.status = dto.status;
      if (dto.status === 'PUBLISHED' && !existing.publishedAt) data.publishedAt = new Date();
    }
    const product = await this.prisma.product.update({ where: { id: productId }, data, include: { category: true } });
    return { product: { id: product.id, slug: product.slug, title: product.title, status: product.status } };
  }

  async deleteMyProduct(userId: string, productId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id: productId, creatorId: userId } as any });
    if (!existing) throw new NotFoundException('Produto não encontrado.');
    await this.prisma.product.update({ where: { id: productId }, data: { deletedAt: new Date() } as any });
    return { deleted: true };
  }

  async archiveMyProduct(userId: string, productId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id: productId, creatorId: userId } as any });
    if (!existing) throw new NotFoundException('Produto não encontrado.');
    await this.prisma.product.update({ where: { id: productId }, data: { status: ProductStatus.ARCHIVED, deletedAt: null } as any });
    return { archived: true };
  }

  async restoreMyProduct(userId: string, productId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id: productId, creatorId: userId } });
    if (!existing) throw new NotFoundException('Produto não encontrado.');
    // Restore back to the state the product had before being moved to trash:
    // archived products stay archived, never-published drafts stay archived,
    // published products become visible again.
    const restoreStatus =
      existing.status === ProductStatus.ARCHIVED || !existing.publishedAt
        ? ProductStatus.ARCHIVED
        : ProductStatus.PUBLISHED;
    await this.prisma.product.update({
      where: { id: productId },
      data: { deletedAt: null, status: restoreStatus },
    });
    return { restored: true, status: restoreStatus };
  }

  async purgeTrash(userId: string) {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const old = await this.prisma.product.findMany({ where: { creatorId: userId, deletedAt: { lt: cutoff } } as any, select: { id: true } });
    let purged = 0;
    for (const p of old) {
      try { await this.prisma.product.delete({ where: { id: p.id } }); purged++; } catch { /* keep referenced */ }
    }
    return { purged };
  }

  async listMySales(userId: string) {
    const items = await this.prisma.orderItem.findMany({
      where: { product: { creatorId: userId }, order: { status: 'PAID' } },
      include: { order: { select: { id: true, orderNumber: true, placedAt: true, customerName: true, status: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    const totalMinor = items.reduce((sum, i) => sum + i.lineTotalMinor, 0);
    const sales = items.map((i) => {
      // Prices already include the 10% NGuvulo commission (total = base + 10%).
      // Recover the seller's base share so the finance views do not overstate commission.
      const sellerNetMinor = Math.round(i.lineTotalMinor / 1.1);
      return {
        id: i.id,
        orderNumber: i.order.orderNumber,
        orderId: i.order.id,
        title: i.title,
        productTitle: i.title,
        quantity: i.quantity,
        lineTotalMinor: i.lineTotalMinor,
        totalMinor: i.lineTotalMinor,
        sellerNetMinor,
        commissionMinor: i.lineTotalMinor - sellerNetMinor,
        status: i.order.status,
        placedAt: i.order.placedAt,
        createdAt: i.order.placedAt,
        customerName: i.order.customerName,
      };
    });
    return { sales, totalMinor, count: items.length };
  }

  async trackAffiliateClick(code: string) {
    const aff = await this.prisma.affiliateProfile.findUnique({ where: { code } });
    if (!aff || !aff.isActive) return { ok: false };
    await this.prisma.affiliateProfile.update({ where: { id: aff.id }, data: { totalClicks: { increment: 1 } } });
    return { ok: true };
  }

  async getOrCreateAffiliate(userId: string) {
    const existing = await this.prisma.affiliateProfile.findUnique({ where: { userId } });
    if (existing) return { affiliate: existing };
    const code = 'NGV' + randomBytes(4).toString('hex').toUpperCase();
    const affiliate = await this.prisma.affiliateProfile.create({ data: { userId, code } });
    return { affiliate };
  }

}
