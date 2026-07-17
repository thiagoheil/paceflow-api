# Pace Flow API

Backend do Pace Flow — **NestJS + Prisma (PostgreSQL) + Arquitetura Hexagonal (Ports & Adapters)**.

## Rodando

```bash
cp .env.example .env       # ajuste DATABASE_URL e JWT_SECRET
npm install
npm run prisma:generate
npm run prisma:migrate     # cria o banco (requer PostgreSQL rodando)
npm run start:dev          # http://localhost:3000/api
npm test                   # testes unitários dos use cases (sem banco)
```

## Arquitetura

Organização por **módulo de domínio** (não por tipo técnico). Cada módulo segue:

```
src/modules/<dominio>/
  domain/          # TypeScript PURO — proibido importar Nest/Prisma/HTTP
    entities/      # Entidades com comportamento (ex.: Empresa.criar, Member.criarOwner)
    value-objects/ # Ex.: Email (normaliza e valida na construção)
    services/      # Regras puras (ex.: flattenPermissions)
    ports/         # Interfaces (contratos) + tokens Symbol de DI
    errors/        # Erros de domínio (sem status HTTP)
  application/
    use-cases/     # Um caso de uso por classe; orquestram ports; testados com fakes
    dtos/          # Input/Output de aplicação (≠ DTOs HTTP)
  infrastructure/
    persistence/prisma/  # Implementa os RepositoryPorts; NUNCA vaza tipo do Prisma
    adapters/            # Hash (bcrypt), JWT, Mailer (templates + transporte)
  presentation/
    http/          # Controllers finos, DTOs class-validator, guards, decorators
    <modulo>.module.ts   # Composição: liga cada PORT ao ADAPTER via token
```

### Regras que o código segue (e o review deve cobrar)

1. **Domain não importa nada de fora** — nem `@nestjs/*`, nem `@prisma/client`.
2. **Ports no domínio, adapters na infraestrutura**, ligados por tokens `Symbol` no módulo Nest.
3. **Use cases não conhecem HTTP**: recebem input tipado, devolvem output tipado, lançam `DomainError`.
4. **Erro de domínio vira HTTP em UM lugar**: `shared/presentation/domain-exception.filter.ts`.
5. **Repositórios convertem Prisma ⇄ entidade de domínio** — o tipo do Prisma morre na camada de persistência.
6. **Multi-tenant**: `empresaId` vem SEMPRE do token (guard → `CurrentSession`), nunca do payload; todo repositório filtra por `empresaId`.
7. **Testes de use case usam fakes em memória** dos ports — sem mock de framework, sem banco.

### Decisões de modelagem

- **`User` (identidade global) ≠ `Member` (vínculo com empresa)**: o mesmo e-mail pode pertencer a N empresas; convites criam `Member` com `status=convidado` e `userId` nulo até o aceite.
- **Vínculo com projeto é sempre FK (`projetoId`)** — nome só para exibição (decisão da Fase 1).
- **Regras financeiras canônicas** (a implementar no módulo `reports`): receita usa `projeto.valorHora ?? cliente.valorHora`; custo de contrato fixo é rateado por mês; margem desconta despesas.
- **Contrato do membro em colunas** (`contratoTipo/Periodo/HorasLimite/ValorMensal`): fonte única de limite e custo.
- **`Cargo.modulos` em JSON**: a estrutura granular (ver/ações/escopo por módulo) é dinâmica por natureza; o domínio (`services/permissions.ts`) é quem interpreta.
- **E-mail**: `MailerPort` + templates puros (`mail-templates.ts`, testáveis) + transporte plugável — `ConsoleMailerAdapter` em dev; SMTP/Resend/SES entram implementando o mesmo port.
- **Timer é client-side** (decisão da Fase 1): a API só recebe a `Sessao` finalizada.

## Módulo de referência: `auth`

Implementado end-to-end como padrão para os demais:

| Endpoint | Use case |
|---|---|
| `POST /api/auth/signup` | `SignUpCompanyUseCase` — cria User (ou reusa com senha conferida), Empresa (trial 14d), cargos padrão e owner admin numa transação; envia e-mail de boas-vindas |
| `POST /api/auth/login` | `LoginUseCase` — autentica, lista empresas do usuário, ativa a escolhida |
| `GET /api/auth/session` | `GetSessionUseCase` — reconstrói o `SessionUser` (permissões resolvidas no servidor) |
| `POST /api/auth/logout` | stateless (cliente descarta o token) |

`SessionUser` devolve `permissions[]` e `scopeProprio[]` prontos — o frontend usa só para gating de UI; a autoridade é o servidor.

## Roadmap — módulos a implementar (mesmo padrão, um por vez)

1. **members** — CRUD de membros, contrato, **convite por e-mail** (template `invite` já pronto; tabela `Convite` com token/expiração; aceite cria/vincula `User`), enforcement de seats do plano, times.
2. **roles** — cargos customizados (CRUD, proteção dos cargos de sistema, realocação ao excluir).
3. **clients** — clientes (ex-colmeias): CRUD, status ativo/pausado/encerrado, horários padrão; organizações + contatos.
4. **projects** — projetos, alocações com papel/horas, limites versionados por semana (`LimiteHoras`), liberações mensais.
5. **boards** — boards/raias/labels/milestones/cards, mover card transacional (reindex de `ordem`), trilha de atividade gerada no domínio, comentários com menções → notificações, anexos (upload em object storage com URL assinada), templates com placeholders.
6. **sessions** — registro/edição de sessões com validação de limites (`avaliarRegistro` como domain service), timesheet semanal (status agregado + transições `rascunho→submetida→aprovada→faturada` com permissões).
7. **finance** — despesas + rentabilidade (`GET /reports/profitability`), regras canônicas de receita/custo/margem.
8. **reports** — visão geral com filtros, mensal/semanal, exportação.
9. **billing** — planos, assinatura, fatura mensal idempotente (job), aviso/limite de seats.
10. **notifications** — listagem/leitura + jobs de alerta (ritmo, sem registro, resumo semanal, prazos).

Transversais pendentes: guard de permissão (`@RequirePermission("modulo.acao")` + policy de escopo de dados), rate limiting em `/auth/*`, auditoria das transições sensíveis.
