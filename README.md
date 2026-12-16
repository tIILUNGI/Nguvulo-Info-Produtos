# NGuvulo

Plataforma de comércio digital para criadores e compradores, com loja pública, área de vendedor, gestão de produtos, encomendas e checkout simulado. O projeto foi desenhado para o mercado angolano, com preços em kwanzas (AOA), interface em português e inglês e arquitetura preparada para expansão internacional.

O repositório é um monorepo que reúne a aplicação web (`apps/web`) e a API (`apps/api`) numa única base de código.

---

## Visão geral

A NGuvulo permite que criadores publiquem e vendam diferentes tipos de produtos — cursos, e-books, livros físicos, eventos, serviços, downloads digitais e subscrições — enquanto compradores descobrem, comparam e adquirem esses produtos num ambiente único.

O sistema está dividido em três grandes domínios:

| Domínio | Responsabilidade |
| --- | --- |
| Loja pública | Landing page, catálogo, páginas de produto, carrinho e checkout |
| Área do vendedor (`/conta`) | Criação e gestão de produtos, vendas, financeiro, afiliados e ferramentas de crescimento |
| Autenticação e conta | Registo, login, sessões, recuperação de palavra-passe e definições |

---

## Principais capacidades

### Loja e compras

- Catálogo misto com produtos da plataforma e produtos publicados por vendedores.
- Pesquisa e filtragem por categoria.
- Página de produto com descrição, tipo, formato de entrega, partilha e código QR.
- Carrinho persistido no dispositivo, com controlo de quantidades, remoção confirmada e cálculo de totais.
- Checkout autenticado com suporte a produtos digitais e físicos (dados de entrega).
- Encomendas pagas disponibilizam os respetivos acessos: ficheiro digital, links de curso, bilhete de evento ou informação de entrega física.
- Números de encomenda no formato `NGV-YYYYMMDD-XXXXXXXX`.

### Vendedores

- Criação de produtos com formulário adaptado ao tipo escolhido.
- Upload de imagens e ficheiros digitais.
- Comissão NGuvulo de 10% calculada no servidor sobre o preço base.
- Edição de produtos, arquivo, envio para lixeira, restauro e limpeza automática de itens com mais de 30 dias.
- Painel de vendas e financeiro com valores líquidos e comissões.
- Programa de afiliados com código próprio e rastreio de cliques.

### Área interna

- Barra lateral fixa com navegação por secções e scroll independente.
- Barra superior com pesquisa global, seletor de idioma e tema claro/escuro/sistema.
- Módulos de Discover, Comunidades, Equipa, Roadmap, Integrações, Indicações e Assistente IA.
- Estado de sessão e definições de perfil, segurança e sessões ativas.

### Plataforma

- Autenticação por cookies `httpOnly`, sessões opacas na base de dados e rotação de refresh token.
- Validação de dados de entrada, limites de taxa e isolamento de recursos por utilizador.
- SEO técnico com metadados por página, `sitemap.xml`, `robots.txt` e páginas legais.
- Interface responsiva, temas claro/escuro/sistema e suporte PT/EN nos elementos estruturais.

---

## Arquitetura

```mermaid
flowchart LR
  U[Utilizador] --> W[Next.js 16<br/>apps/web]
  W -->|rewrite /api/v1| A[NestJS 12<br/>apps/api]
  A --> P[(PostgreSQL)]
  A --> F[Uploads locais<br/>/uploads]
  W --> L[(localStorage /<br/>sessionStorage)]
```

- **Frontend** — Next.js com App Router, renderização no servidor e componentes cliente para estados interativos. O browser comunica com `/api/v1`, que é reescrito para a API.
- **Backend** — API REST versionada em `/api/v1`, documentada com Swagger em `/docs`.
- **Persistência** — PostgreSQL através do Prisma ORM.
- **Ficheiros** — uploads guardados em `apps/api/uploads` e servidos em `/uploads`.
- **Estado local** — carrinho, idioma, tema, perfil Discover e outros módulos locais usam armazenamento do browser.

---

## Stack tecnológica

| Camada | Tecnologia |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | NestJS 12, TypeScript, Prisma ORM |
| Base de dados | PostgreSQL 17 |
| Autenticação | JWT de acesso, cookies `httpOnly`, sessões opacas com hash HMAC, bcrypt |
| Validação | `class-validator`, `class-transformer` e Zod para variáveis de ambiente |
| Documentação API | Swagger / OpenAPI |
| Testes | Vitest |
| Infraestrutura local | Docker Compose (PostgreSQL e Redis) |

---

## Estrutura do repositório

```text
digital-ecosystem/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/        # Migrações SQL
│   │   │   ├── schema.prisma      # Modelo de dados
│   │   │   └── seed.mjs           # Dados iniciais
│   │   ├── src/
│   │   │   ├── auth/              # Autenticação, sessões, DTOs e limites
│   │   │   ├── commerce/          # Catálogo, encomendas, vendedor, afiliados
│   │   │   ├── uploads/           # Upload de ficheiros
│   │   │   ├── config/            # Validação de ambiente
│   │   │   └── database/          # Módulo Prisma
│   │   └── test/                  # Testes end-to-end da API
│   └── web/
│       ├── public/                # Imagens, ícones e metadados estáticos
│       └── src/
│           ├── app/               # Rotas App Router
│           ├── components/        # Componentes de UI
│           ├── data/              # Catálogo estático
│           └── lib/               # Clientes de API, i18n, SEO, carrinho
├── docs/                          # Documentação técnica
├── docker-compose.yml
└── package.json
```

---

## Modelo de domínio

| Entidade | Descrição |
| --- | --- |
| `User` | Conta de utilizador, estado, modo de conta e credenciais |
| `Role` / `UserRole` | Perfis de autorização associados ao utilizador |
| `Session` | Sessões ativas com hash do refresh token, IP e user agent |
| `PasswordResetToken` | Tokens de reposição de palavra-passe de uso único |
| `Category` | Categorias do catálogo |
| `Product` | Produto com tipo, estado, preço em unidades menores e metadados |
| `Order` | Encomenda, estado, método de pagamento e dados de entrega |
| `OrderItem` | Linhas da encomenda com preço e título no momento da compra |
| `Payment` | Registo de pagamento associado à encomenda |
| `AffiliateProfile` | Perfil de afiliado com código único e contagem de cliques |

Os preços são armazenados em unidades menores (`priceMinor`) para evitar erros de arredondamento. O estado de um produto pode ser `DRAFT`, `PENDING_REVIEW`, `PUBLISHED`, `REJECTED`, `ARCHIVED` ou `SUSPENDED`. A eliminação de produtos é lógica (`deletedAt`) e a limpeza definitiva ocorre após 30 dias na lixeira.

---

## API

Base: `http://localhost:4000/api/v1`  
Documentação interativa: `http://localhost:4000/docs`

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/auth/register` | Cria conta e inicia sessão |
| `POST` | `/auth/login` | Inicia sessão |
| `POST` | `/auth/refresh` | Rotaciona a sessão com o cookie de refresh |
| `POST` | `/auth/logout` | Termina a sessão atual |
| `POST` | `/auth/forgot-password` | Solicita link de reposição |
| `POST` | `/auth/reset-password` | Redefine a palavra-passe |
| `GET` | `/auth/me` | Perfil do utilizador autenticado |
| `PATCH` | `/auth/me` | Atualiza nome e modo de conta |
| `POST` | `/auth/change-password` | Altera a palavra-passe |
| `GET` | `/auth/sessions` | Lista sessões ativas |
| `DELETE` | `/auth/sessions/:id` | Encerra uma sessão própria |

### Catálogo e encomendas

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/catalog/products` | Produtos publicados |
| `GET` | `/catalog/products/:slug` | Detalhe de produto publicado |
| `GET` | `/catalog/categories` | Lista de categorias |
| `GET` | `/orders/payment-info` | Métodos e estado do fornecedor de pagamento |
| `GET` | `/orders` | Encomendas do utilizador autenticado |
| `POST` | `/orders` | Cria encomenda com validação de preços no servidor |
| `GET` | `/orders/:id` | Detalhe de encomenda própria |
| `POST` | `/orders/:id/pay` | Processa pagamento da encomenda |

### Vendedor e afiliados

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/seller/summary` | Resumo da conta de vendedor |
| `GET` | `/seller/sales` | Vendas pagas dos produtos próprios |
| `GET` | `/seller/products?filter=active\|archived\|trash` | Produtos por estado |
| `POST` | `/seller/products` | Cria produto |
| `GET` | `/seller/products/:id` | Detalhe de produto próprio |
| `PATCH` | `/seller/products/:id` | Atualiza produto próprio |
| `DELETE` | `/seller/products/:id` | Move produto para a lixeira |
| `POST` | `/seller/products/:id/archive` | Arquiva produto |
| `POST` | `/seller/products/:id/restore` | Restaura produto da lixeira |
| `POST` | `/seller/products/purge-trash` | Limpa produtos antigos da lixeira |
| `GET` | `/affiliate/me` | Perfil de afiliado |
| `POST` | `/affiliate/activate` | Ativa perfil de afiliado |
| `POST` | `/affiliate/track/:code` | Regista clique de afiliado |

---

## Rotas do frontend

### Públicas

| Rota | Página |
| --- | --- |
| `/` | Landing page e catálogo |
| `/produto/[slug]` | Página pública de produto |
| `/login` | Entrar, criar conta e recuperar acesso |
| `/redefinir-palavra-passe` | Definição de nova palavra-passe |
| `/checkout` | Checkout |
| `/privacidade` | Política de privacidade e cookies |
| `/termos` | Termos e condições |

### Área interna

| Rota | Módulo |
| --- | --- |
| `/conta` | Visão geral |
| `/conta/catalogo` | Catálogo |
| `/conta/carrinho` | Carrinho |
| `/conta/compras` | Minhas compras |
| `/conta/produtos` | Meus produtos |
| `/conta/produtos/novo` | Novo produto |
| `/conta/descobrir` | Discover / Gestão |
| `/conta/comunidades` | Comunidades |
| `/conta/vendas` | Vendas |
| `/conta/financeiro` | Financeiro |
| `/conta/afiliados` | Afiliados |
| `/conta/indicacoes` | Indicações |
| `/conta/integracoes` | Integrações |
| `/conta/equipa` | Equipa |
| `/conta/roadmap` | Roadmap |
| `/conta/assistente` | Assistente IA |
| `/conta/definicoes` | Definições |

---

## Segurança

- **Sessões** — o token de acesso é um JWT de curta duração (15 minutos por defeito). O refresh token é um valor opaco guardado apenas em cookie `httpOnly` e na base de dados como hash HMAC-SHA256.
- **Rotação e reutilização** — cada renovação revoga a sessão anterior e cria uma nova. A reutilização de um refresh token revogado encerra todas as sessões do utilizador.
- **Concorrência** — o cliente agrupa renovações simultâneas numa única promessa e o servidor reivindica a rotação de forma atómica.
- **Palavras-passe** — armazenadas com bcrypt (custo 12); a reposição usa tokens de uso único com validade de 30 minutos e revoga as sessões existentes.
- **Autorização** — recursos de vendedor e encomendas são sempre filtrados pelo utilizador autenticado, prevenindo acesso indevido por ID.
- **Validação** — DTOs com `class-validator`, limites de tamanho e formato, e validação de variáveis de ambiente com Zod.
- **Limites de taxa** — proteção em memória para login, registo, renovação, reposição de palavra-passe e criação de encomendas.
- **Cabeçalhos** — Helmet ativo e CORS restrito à origem configurada da aplicação web.
- **Segredos** — exclusivamente em variáveis de ambiente do backend; o ficheiro `.env` não é versionado.

---

## Pagamentos e comissões

O fornecedor de pagamento é selecionado por `PAYMENTS_PROVIDER`. O valor `demo` ativa um processador simulado que aprova encomendas para fins de demonstração e desenvolvimento. A API não comunica com processadores reais nem processa dados de cartões.

O catálogo e o checkout recalculam sempre os preços no servidor. Produtos de vendedores têm uma comissão de 10% aplicada sobre o preço base:

```text
preço final = preço base + arredondar(preço base × 0,10)
```

---

## Internacionalização e temas

- O idioma é controlado por `I18nProvider` (`pt` e `en`) e persistido em `nguvulo.lang`.
- A área interna suporta tema claro, escuro e sistema, persistido em `nguvulo.theme` e aplicado por `data-theme`.
- A barra lateral e a barra superior partilham a mesma superfície visual em ambos os temas.

---

## Configuração e execução

### Requisitos

- Node.js 20 ou superior
- pnpm 10
- Docker (opcional, para PostgreSQL e Redis locais)

### Instalação

```powershell
pnpm install
docker compose up -d postgres redis
copy .env.example .env
```

Preencher `JWT_ACCESS_SECRET` e `JWT_REFRESH_SECRET` no `.env` com valores aleatórios longos. Em Windows, o comando `copy` pode ser substituído por `Copy-Item .env.example .env`.

### Base de dados

```powershell
pnpm --filter api exec prisma migrate deploy
pnpm --filter api prisma:seed
```

### Desenvolvimento

```powershell
pnpm dev
```

### Produção local

```powershell
pnpm --filter api build
pnpm --filter web build
pnpm --filter api start:prod
pnpm --filter web start
```

### Serviços

| Serviço | URL |
| --- | --- |
| Aplicação web | `http://localhost:3000` |
| API | `http://localhost:4000/api/v1` |
| Healthcheck | `http://localhost:4000/api/v1/health` |
| Swagger | `http://localhost:4000/docs` |
| PostgreSQL (Docker) | `localhost:5433` |
| Redis (Docker) | `localhost:6379` |

---

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `NODE_ENV` | Ambiente de execução (`development` / `production`) |
| `API_PORT` | Porta da API (por defeito `4000`) |
| `WEB_URL` | Origem permitida em CORS e links de reposição |
| `API_URL` | URL da API para o frontend |
| `DATABASE_URL` | String de ligação PostgreSQL |
| `REDIS_URL` | Endereço Redis |
| `JWT_ACCESS_SECRET` | Segredo de assinatura dos tokens de acesso |
| `JWT_REFRESH_SECRET` | Segredo para hash dos refresh tokens |
| `JWT_ACCESS_TTL_SECONDS` | Duração do token de acesso em segundos |
| `AUTH_EXPOSE_RESET_LINK` | Expõe o link de reposição na resposta em desenvolvimento/testes |
| `TRUST_PROXY` | Configuração de proxy de confiança do Express |
| `PAYMENTS_PROVIDER` | Fornecedor de pagamento (`demo`) |
| `NEXT_PUBLIC_SITE_URL` | URL pública usada em metadados, sitemap e robots |
| `NEXT_PUBLIC_GA_ID` | ID do Google Analytics 4 (opcional) |
| `S3_*` | Reservado para armazenamento de objetos em fases futuras |

---

## Scripts

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Arranca web e API em modo de desenvolvimento |
| `pnpm build` | Compila web e API |
| `pnpm lint` | Executa análise estática |
| `pnpm test` | Executa os testes |
| `pnpm --filter api build` | Compila a API |
| `pnpm --filter web build` | Compila o frontend |
| `pnpm --filter api start:prod` | Inicia a API compilada |
| `pnpm --filter web start` | Inicia o frontend compilado |
| `pnpm --filter api exec prisma migrate deploy` | Aplica migrações |
| `pnpm --filter api prisma:seed` | Insere dados iniciais |

---

## Documentação adicional

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — decisões de arquitetura
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — evolução prevista
- [`docs/AUDIT.md`](docs/AUDIT.md) — auditoria técnica e verificações realizadas
- [`docs/TEST_REPORT_PHASE_1.md`](docs/TEST_REPORT_PHASE_1.md) — relatório de testes inicial
