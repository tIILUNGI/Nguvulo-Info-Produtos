# Relatório da Fase 1

## Executado

- Inspeção do ambiente.
- Criação da monorepo pnpm.
- Scaffold Next.js.
- Scaffold NestJS.
- Configuração Docker Compose.
- Configuração inicial de Prisma/PostgreSQL.
- Página inicial premium e responsiva.
- Swagger.
- ValidationPipe.
- Helmet e CORS.
- Health endpoint.
- Validação e geração do cliente Prisma.
- Migração inicial aplicada no PostgreSQL local.
- PostgreSQL e Redis iniciados via Docker Compose.
- Testes unitários da API: 2 aprovados.
- Build Next.js.
- Build NestJS.

## Resultados

- Schema Prisma: válido.
- Migração inicial: aplicada no PostgreSQL local.
- Testes API: 2 aprovados.
- Build Next.js: passou.
- Build NestJS: passou.

## Limitações

- Prisma CLI não conseguiu autenticar na porta publicada do Docker no Windows; a migração foi gerada e aplicada diretamente via `psql`.
- Autenticação e RBAC ficam para a Fase 2.
- Pagamentos reais não foram integrados.

## Próxima fase

Implementar identidade: registo, login, refresh tokens, recuperação de palavra-passe,
roles, permissions, guards e dashboard básico do consumidor.
