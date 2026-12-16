# NGuvulo: Marketplace digital de Angola

Plataforma de comércio digital (web + API) para criadores e compradores em Angola.
Inclui catálogo de produtos digitais e físicos, carrinho, checkout com pagamento simulado,
área interna do vendedor, afiliados e módulos de gestão.

## Estrutura

- `apps/web`: frontend Next.js 16 (App Router), PT/EN, SEO, páginas legais, painel `/conta`.
- `apps/api`: API NestJS 12 + Prisma + PostgreSQL (`/api/v1`, Swagger em `/docs`).
- `docs/`: arquitetura, roadmap e relatório de auditoria.

## Requisitos

- Node.js 20+ e pnpm 10
- PostgreSQL (local em `5433` via `docker compose`, ou instância própria)
- Redis em `6379` (opcional nesta fase; a API não depende dele para o fluxo atual)

## Arranque local

```powershell
pnpm install
docker compose up -d postgres redis
copy .env.example .env
# Preencher os segredos JWT no .env
pnpm --filter api exec prisma db push
pnpm --filter api prisma:seed
pnpm --filter api build
pnpm --filter web build
pnpm --filter api start:prod   # http://localhost:4000
pnpm --filter web start        # http://localhost:3000
```

Em desenvolvimento pode usar `pnpm dev` na raiz.

Endpoints principais:

- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- Healthcheck: http://localhost:4000/api/v1/health
- Swagger: http://localhost:4000/docs

## Conta de demonstração

- Email: `demo@nguvulo.ao`
- Palavra-passe: `Demo12345`

O registo, login, recuperação e reposição de palavra-passe funcionam com contas reais.
O botão "Continuar com Google" está visível mas identificado como indisponível ("em breve").

## Funcionalidades

- Landing page pública com cabeçalho fixo, catálogo, categorias, pesquisa, newsletter e checkout.
- Autenticação com cookies `httpOnly`, sessões opacas em base de dados, rotação de refresh token
  com deteção de reutilização, limites de tentativas e recuperação de palavra-passe por link.
- Loja: catálogo com produtos estáticos e de vendedores, pesquisa por categoria, carrinho em
  `localStorage`, confirmação ao remover itens, checkout autenticado e pagamento simulado.
- Vendedores: criação de produtos por tipo (curso, e-book, livro físico, evento, serviço, download
  digital, subscrição), upload de ficheiros, edição, arquivo, lixeira com restauro e limpeza após 30 dias.
- Comissão NGuvulo de 10% calculada no servidor sobre o preço base.
- Encomendas pagas expõem os acessos: ficheiro digital, links de curso, bilhete de evento ou dados de entrega.
- Painel interno (`/conta`) com barra superior (pesquisa, idioma, tema claro/escuro/sistema),
  barra lateral fixa com scroll independente e módulos de Discover, Comunidades, Vendas, Financeiro,
  Afiliados, Indicações, Integrações, Equipa, Roadmap, Assistente IA e Definições.
- Módulos sem backend dedicado (perfil Discover, comunidades, equipa, roadmap, integrações,
  indicações e assistente) são guardados localmente no dispositivo e identificados na interface.

## Segurança e limitações conhecidas

- Segredos apenas em variáveis de ambiente do backend; `.env` não é versionado.
- Validação de entrada com `class-validator`/Zod, limites de taxa em memória e consultas
  de propriedade filtradas pelo utilizador autenticado (proteção contra IDOR).
- O pagamento é **simulado** (`PAYMENTS_PROVIDER=demo`). Não há integração real com Multicaixa
  Express nem transferências bancárias.
- Os ficheiros carregados em `/uploads` são servidos publicamente (adequado para imagens e
  demonstração; armazenamento privado com URLs assinados fica para produção).
- A tradução PT/EN cobre a navegação, autenticação, tema e elementos da área interna; parte do
  conteúdo detalhado das páginas e da landing continua apenas em português.
- Os módulos locais não sincronizam entre dispositivos.

Ver `docs/AUDIT.md` para o resultado da auditoria técnica.
