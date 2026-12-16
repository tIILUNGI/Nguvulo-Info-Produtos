# Arquitetura

## Modelo

O MVP utiliza um monorepo pnpm com aplicações Next.js e NestJS e um módulo modular monolítico
no backend. PostgreSQL é a fonte de verdade; Redis fica reservado para cache, filas e jobs.

## Aplicações

- `apps/web`: interface pública e dashboards.
- `apps/api`: REST API, autenticação, catálogo, comércio e integrações.

## Regras

- `/api/v1` para endpoints versionados.
- Validação server-side em todos os DTOs.
- Autorizações no backend.
- Valores monetários em unidades menores ou tipos decimais do banco.
- Migrações Prisma explícitas.
- Integrações externas atrás de interfaces substituíveis.

## Fases

1. Fundação.
2. Identidade e permissões.
3. Criadores e loja.
4. Catálogo e marketplace.
5. Comércio e pagamentos.
6. Entrega digital.
7. Educação.
8. Ticketing.
9. Publicação física.
10. Administração.
11. Expansões P1.
12. Qualidade e deployment.
