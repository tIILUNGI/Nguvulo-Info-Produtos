# Auditoria técnica (Dezembro 2026)

## Verificações executadas

- Build de produção da API (`pnpm --filter api build`) e do frontend (`pnpm --filter web build`).
- Script de integração contra a API real (`http://localhost:4000/api/v1`) com 55 verificações:
  registo, login, sessão, rotação e reutilização de refresh token, logout, reposição de palavra-passe,
  uploads, CRUD de produtos do vendedor, comissão de 10%, arquivo/lixeira/restauro, catálogo,
  encomendas digitais e físicas, pagamento simulado, isolamento entre utilizadores (IDOR).
- Navegação nas 17 rotas do painel `/conta` em browser real, sem erros de consola, com títulos de
  página próprios, topo acima do título e sem overflow horizontal.
- Teste de logout e redirecionamento de rota protegida para `/login?redirect=...`.

## Correções aplicadas nesta ronda

1. **Renovação de sessão concorrente (logout inesperado no Discover)**
   - Cliente: `authenticatedRequest` passou a partilhar uma única promessa de renovação (single-flight),
     evitando que pedidos paralelos usem o mesmo refresh token e disparem a deteção de reutilização.
   - Servidor: rotação de sessão com reivindicação atómica (`updateMany` com `revokedAt: null`),
     impedindo a criação de sessões duplicadas em corridas.
   - Dashboard: só redireciona para login em 401/403; falhas de rede mostram erro com botão de repetir.
2. **Barra superior do painel** movida para cima do título da página (`dashTopbar` sticky + `dashPageHead`),
   com correção de especificidade CSS que fazia a barra quebrar em duas linhas em mobile.
3. **Discover**: links convertidos para `next/link`, linhas de perfil com `flex-wrap` e quebra de texto,
   metadados de página adicionados.
4. **Encomendas**: produtos na lixeira excluídos da criação de encomendas (antes podiam ser comprados por slug).
5. **Restauro da lixeira**: produto arquivado restaura como arquivado (antes voltava a público).
6. **Financeiro/Vendas**: a API devolve campos consistentes e líquido/comissão corretos; as páginas
   deixaram de mostrar valores em falta.
7. **Validação de produtos**: URLs de ficheiro/pré-visualização/YouTube, listas e bilhetes validados
   com limites de tamanho e formato; strings opcionais vazias tratadas como ausentes.
8. **Metadados**: adicionados títulos/descrições próprios às 8 páginas do painel que só tinham o título padrão.
9. **Higiene do repositório**: `.gitignore` passa a excluir `uploads/`, `.env.*` (exceto exemplo) e `*.tsbuildinfo`.

## Resultado dos testes

- Integração API: 55/55 verificações aprovadas.
- Builds: API e web concluídos sem erros.
- Browser: 17/17 rotas do painel carregaram sem erros de consola nem overflow.

## Limitações conhecidas (não bloqueantes, documentadas)

- Pagamento é simulado (`demo`); não há integração real com meios de pagamento.
- Ficheiros em `/uploads` são públicos; para produção é recomendável armazenamento privado
  com URLs assinados, especialmente para conteúdo pago.
- Cobertura PT/EN parcial: navegação, autenticação, tema e elementos da área interna estão traduzidos;
  grande parte do texto detalhado das páginas e da landing continua só em português.
- Módulos locais (Discover, Comunidades, Equipa, Roadmap, Integrações, Indicações, Assistente)
  persistem em `localStorage`, não na base de dados.
- Limites de taxa em memória: reiniciam com o processo e não são partilhados entre instâncias.
- Não existe rate limit dedicado no endpoint público de tracking de afiliados.
