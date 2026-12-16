import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { RateLimitService } from './../src/auth/rate-limit.js';
import { PrismaService } from './../src/database/prisma.service.js';

const runId = `${Date.now()}`;
const emailPrefix = `e2e.${runId}`;
const password = 'segredo123';
const newPassword = 'novosegredo456';

function emailFor(name: string): string {
  return `${emailPrefix}.${name}@nguvulo.ao`;
}

describe('Auth (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let limiter: RateLimitService;
  let server: Parameters<typeof request>[0];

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

  it('rejects invalid registration payloads with Portuguese messages', async () => {
    const response = await request(server)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'invalido', password: '123', acceptTerms: false })
      .expect(400);

    expect(response.body.message).toBe(
      'O nome deve ter entre 2 e 80 caracteres.',
    );
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        'Introduz um email válido.',
        'A palavra-passe deve ter entre 8 e 72 caracteres e incluir letras e números.',
        'Aceita os termos e a política de privacidade para continuares.',
      ]),
    );
  });

  it('rejects unknown properties sent to the API', async () => {
    const response = await request(server)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ana Teste',
        email: emailFor('extra'),
        password,
        acceptTerms: true,
        isAdmin: true,
      })
      .expect(400);

    expect(response.body.message).toContain('isAdmin');
  });

  it('registers an account, starts a session and blocks duplicate emails', async () => {
    const agent = request.agent(server);
    const payload = {
      name: 'Ana Registo',
      email: emailFor('registo'),
      password,
      acceptTerms: true,
    };

    const register = await agent.post('/api/v1/auth/register').send(payload).expect(201);
    expect(register.body.user).toMatchObject({
      name: 'Ana Registo',
      email: emailFor('registo'),
      status: 'ACTIVE',
      roles: ['CONSUMER'],
    });
    expect(register.body.user.passwordHash).toBeUndefined();

    const me = await agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.user.email).toBe(emailFor('registo'));
    expect(me.body.user.activeSessions).toBe(1);

    await request(server)
      .post('/api/v1/auth/register')
      .send(payload)
      .expect(409);

    await agent.post('/api/v1/auth/logout').send({}).expect(200);
    await agent.get('/api/v1/auth/me').expect(401);
  });

  it('logs in with valid credentials and throttles repeated failures', async () => {
    const email = emailFor('login');
    await request(server)
      .post('/api/v1/auth/register')
      .send({ name: 'Bruno Login', email, password, acceptTerms: true })
      .expect(201);

    await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password: 'errada123' })
      .expect(401);

    const agent = request.agent(server);
    await agent
      .post('/api/v1/auth/login')
      .send({ email, password, remember: true })
      .expect(200);
    await agent.get('/api/v1/auth/me').expect(200);

    // O limite por IP já consumiu 2 pedidos (antes e depois do registo).
    limiter.reset();
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await request(server)
        .post('/api/v1/auth/login')
        .send({ email, password: 'errada123' })
        .expect(401);
    }

    const blocked = await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(429);
    expect(blocked.body.message).toContain('Demasiados pedidos');
  });

  it('completes the forgot and reset password flow with a single-use token', async () => {
    const email = emailFor('recuperar');
    await request(server)
      .post('/api/v1/auth/register')
      .send({ name: 'Carla Recuperar', email, password, acceptTerms: true })
      .expect(201);

    const unknown = await request(server)
      .post('/api/v1/auth/forgot-password')
      .send({ email: emailFor('inexistente') })
      .expect(200);
    expect(unknown.body.message).toContain('Se existir uma conta');
    expect(unknown.body.resetUrl).toBeUndefined();

    const forgot = await request(server)
      .post('/api/v1/auth/forgot-password')
      .send({ email })
      .expect(200);
    expect(forgot.body.resetUrl).toContain('/redefinir-palavra-passe?token=');

    const token = new URL(forgot.body.resetUrl).searchParams.get('token');
    expect(token).toBeTruthy();

    await request(server)
      .post('/api/v1/auth/reset-password')
      .send({ token: 'a'.repeat(64), password: newPassword })
      .expect(400);

    await request(server)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: newPassword })
      .expect(200);

    await request(server)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'outrasenha789' })
      .expect(400);

    await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(401);

    await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password: newPassword })
      .expect(200);
  });

  it('updates the profile and changes the password of the authenticated user', async () => {
    const agent = request.agent(server);
    const email = emailFor('perfil');
    await agent
      .post('/api/v1/auth/register')
      .send({ name: 'Diogo Perfil', email, password, acceptTerms: true })
      .expect(201);

    const updated = await agent
      .patch('/api/v1/auth/me')
      .send({ name: 'Diogo Manuel' })
      .expect(200);
    expect(updated.body.user.name).toBe('Diogo Manuel');

    await agent
      .post('/api/v1/auth/change-password')
      .send({ currentPassword: 'errada123', newPassword })
      .expect(400);

    await agent
      .post('/api/v1/auth/change-password')
      .send({ currentPassword: password, newPassword })
      .expect(200);

    // A sessão atual continua válida; as restantes são encerradas.
    await agent.get('/api/v1/auth/me').expect(200);
    await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password: newPassword })
      .expect(200);
  });

  it('prevents one user from reading or revoking sessions of another user', async () => {
    const agentA = request.agent(server);
    const agentB = request.agent(server);

    await agentA
      .post('/api/v1/auth/register')
      .send({ name: 'Eva Sessao', email: emailFor('sessao.a'), password, acceptTerms: true })
      .expect(201);
    await agentB
      .post('/api/v1/auth/register')
      .send({ name: 'Fabio Sessao', email: emailFor('sessao.b'), password, acceptTerms: true })
      .expect(201);

    const sessionsB = await agentB.get('/api/v1/auth/sessions').expect(200);
    const sessionBId = sessionsB.body.sessions[0].id;

    const sessionsA = await agentA.get('/api/v1/auth/sessions').expect(200);
    expect(sessionsA.body.sessions[0].id).not.toBe(sessionBId);

    await agentA.delete(`/api/v1/auth/sessions/${sessionBId}`).expect(404);
    await agentA.delete('/api/v1/auth/sessions/not-a-uuid').expect(400);

    // A sessão de B continua ativa e A não consegue listar dados de B.
    await agentB.get('/api/v1/auth/me').expect(200);
  });
});
