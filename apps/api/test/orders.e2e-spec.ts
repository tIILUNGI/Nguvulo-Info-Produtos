import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { RateLimitService } from './../src/auth/rate-limit.js';
import { PrismaService } from './../src/database/prisma.service.js';

const runId = `${Date.now()}`;
const emailPrefix = `e2e.orders.${runId}`;
const password = 'segredo123';

type OrderResponse = {
  id: string;
  orderNumber: string;
  status: string;
  subtotalMinor: number;
  totalMinor: number;
  items: Array<{
    slug: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }>;
  payment: {
    status: string;
    simulated: boolean;
    reference: string | null;
  } | null;
};

function emailFor(name: string): string {
  return `${emailPrefix}.${name}@nguvulo.ao`;
}

describe('Commerce / orders (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let limiter: RateLimitService;
  let server: Parameters<typeof request>[0];

  async function registerAgent(name: string) {
    const agent = request.agent(server);
    await agent
      .post('/api/v1/auth/register')
      .send({
        name,
        email: emailFor(name.toLowerCase()),
        password,
        acceptTerms: true,
      })
      .expect(201);
    return agent;
  }

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    limiter = app.get(RateLimitService);
    server = app.getHttpServer();
  });

  beforeEach(() => {
    limiter.reset();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { startsWith: `${emailPrefix}.` } },
    });
    await app.close();
  });

  it('lists the seeded published catalog publicly', async () => {
    const response = await request(server)
      .get('/api/v1/catalog/products')
      .expect(200);

    expect(response.body.products.length).toBeGreaterThanOrEqual(12);
    expect(
      response.body.products.find(
        (product: { slug: string }) => product.slug === 'design-grafico',
      ),
    ).toMatchObject({
      title: 'Formação Completa em Design Gráfico',
      priceMinor: 2490000,
      currency: 'AOA',
    });
  });

  it('requires authentication and validates order payloads', async () => {
    await request(server)
      .post('/api/v1/orders')
      .send({ items: [{ slug: 'design-grafico', quantity: 1 }], paymentMethod: 'BANK_TRANSFER' })
      .expect(401);

    await request(server).get('/api/v1/orders').expect(401);

    const agent = await registerAgent('Validacao');

    const empty = await agent
      .post('/api/v1/orders')
      .send({ items: [], paymentMethod: 'BANK_TRANSFER' })
      .expect(400);
    expect(empty.body.message).toBe('Adiciona pelo menos um produto ao carrinho.');

    const badQuantity = await agent
      .post('/api/v1/orders')
      .send({ items: [{ slug: 'design-grafico', quantity: 0 }], paymentMethod: 'BANK_TRANSFER' })
      .expect(400);
    expect(badQuantity.body.message).toContain('quantidade');

    const badMethod = await agent
      .post('/api/v1/orders')
      .send({ items: [{ slug: 'design-grafico', quantity: 1 }], paymentMethod: 'BITCOIN' })
      .expect(400);
    expect(badMethod.body.message).toBe('Seleciona um método de pagamento válido.');

    const extraProperty = await agent
      .post('/api/v1/orders')
      .send({
        items: [{ slug: 'design-grafico', quantity: 1, priceMinor: 1 }],
        paymentMethod: 'BANK_TRANSFER',
      })
      .expect(400);
    expect(extraProperty.body.message).toContain('priceMinor');

    const missingPhone = await agent
      .post('/api/v1/orders')
      .send({
        items: [{ slug: 'design-grafico', quantity: 1 }],
        paymentMethod: 'MULTICAIXA_EXPRESS',
      })
      .expect(400);
    expect(missingPhone.body.message).toBe(
      'Indica o número Multicaixa Express para concluir o pagamento.',
    );

    const badPhone = await agent
      .post('/api/v1/orders')
      .send({
        items: [{ slug: 'design-grafico', quantity: 1 }],
        paymentMethod: 'MULTICAIXA_EXPRESS',
        customerPhone: '12345',
      })
      .expect(400);
    expect(badPhone.body.message).toContain('9 dígitos');

    const unknownProduct = await agent
      .post('/api/v1/orders')
      .send({ items: [{ slug: 'produto-inexistente', quantity: 1 }], paymentMethod: 'BANK_TRANSFER' })
      .expect(400);
    expect(unknownProduct.body.message).toContain('já não estão disponíveis');

    const duplicateProduct = await agent
      .post('/api/v1/orders')
      .send({
        items: [
          { slug: 'design-grafico', quantity: 1 },
          { slug: 'design-grafico', quantity: 2 },
        ],
        paymentMethod: 'BANK_TRANSFER',
      })
      .expect(400);
    expect(duplicateProduct.body.message).toBe('Há produtos repetidos na encomenda.');
  });

  it('creates an order with server-side totals and protects it from other users', async () => {
    const owner = await registerAgent('Dono');
    const other = await registerAgent('Outro');

    const created = await owner
      .post('/api/v1/orders')
      .send({
        items: [
          { slug: 'design-grafico', quantity: 2 },
          { slug: 'financas-pessoais', quantity: 1 },
        ],
        paymentMethod: 'MULTICAIXA_EXPRESS',
        customerPhone: '+244 923 456 789',
        notes: 'Contacto por email.',
      })
      .expect(201);

    const order = created.body.order as OrderResponse;
    expect(order.status).toBe('PENDING_PAYMENT');
    expect(order.orderNumber).toMatch(/^NGV-\d{8}-[A-F0-9]{8}$/);
    expect(order.subtotalMinor).toBe(2490000 * 2 + 490000);
    expect(order.totalMinor).toBe(order.subtotalMinor);
    expect(order.items).toHaveLength(2);
    expect(order.payment).toMatchObject({ status: 'PENDING', simulated: true });
    expect(order).not.toHaveProperty('user');
    expect(JSON.stringify(order)).not.toContain('passwordHash');

    const list = await owner.get('/api/v1/orders').expect(200);
    expect(list.body.orders).toHaveLength(1);
    expect(list.body.orders[0].id).toBe(order.id);

    const detail = await owner.get(`/api/v1/orders/${order.id}`).expect(200);
    expect(detail.body.order.customerPhone).toBe('923456789');
    expect(detail.body.order.items[0]).toMatchObject({
      slug: 'design-grafico',
      typeLabel: 'Curso online',
      unitPriceMinor: 2490000,
      quantity: 2,
      lineTotalMinor: 4980000,
    });
    expect(detail.body.order.items[0].image).toBe('/images/prod-design.jpg');
    expect(detail.body.order.items[0].delivery).toBe('Acesso imediato');

    // Outro utilizador não pode ler nem pagar a encomenda alheia.
    const foreignDetail = await other.get(`/api/v1/orders/${order.id}`).expect(404);
    expect(foreignDetail.body.message).toBe('Encomenda não encontrada.');
    await other.post(`/api/v1/orders/${order.id}/pay`).send({}).expect(404);
    const otherList = await other.get('/api/v1/orders').expect(200);
    expect(otherList.body.orders).toHaveLength(0);

    // IDs inválidos são rejeitados com 400.
    await owner.get('/api/v1/orders/nao-e-uuid').expect(400);
    await owner.post('/api/v1/orders/nao-e-uuid/pay').send({}).expect(400);
  });

  it('pays a pending order once and supports bank transfer without phone', async () => {
    const owner = await registerAgent('Pagamento');

    const created = await owner
      .post('/api/v1/orders')
      .send({
        items: [{ slug: 'luanda-creative-summit', quantity: 3 }],
        paymentMethod: 'BANK_TRANSFER',
      })
      .expect(201);

    const orderId = created.body.order.id as string;
    expect(created.body.order.totalMinor).toBe(1200000 * 3);

    const paid = await owner.post(`/api/v1/orders/${orderId}/pay`).send({}).expect(200);
    expect(paid.body.order).toMatchObject({
      status: 'PAID',
      subtotalMinor: 3600000,
      totalMinor: 3600000,
    });
    expect(paid.body.order.paidAt).toBeTruthy();
    expect(paid.body.order.payment).toMatchObject({
      status: 'PAID',
      simulated: true,
    });
    expect(paid.body.order.payment.reference).toMatch(/^DEMO-NGV-/);

    const repeat = await owner
      .post(`/api/v1/orders/${orderId}/pay`)
      .send({})
      .expect(409);
    expect(repeat.body.message).toBe('Esta encomenda já foi paga.');

    const listed = await owner.get('/api/v1/orders').expect(200);
    expect(listed.body.orders[0].status).toBe('PAID');
    expect(listed.body.orders[0].itemCount).toBe(3);
  });
});
