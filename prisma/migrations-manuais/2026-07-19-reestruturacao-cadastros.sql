-- ============================================================================
-- Reestruturação de cadastros (reunião 19/07/2026)
-- ----------------------------------------------------------------------------
-- O DDL das tabelas/colunas novas sai do `prisma migrate dev`. Este script
-- cobre o que o Prisma NÃO infere: renames semânticos e migração de dados.
-- Rodar APÓS aplicar o migrate em ambientes que já possuem dados.
-- ============================================================================

BEGIN;

-- 1) TimesheetStatus: "submetida" → "fechada" ("fechar relatório")
--    (rodar ANTES do prisma migrate, senão o migrate tenta drop/recreate do enum)
ALTER TYPE "TimesheetStatus" RENAME VALUE 'submetida' TO 'fechada';

-- 2) Perfil padrão: COLABORADOR → PROFISSIONAL (chave + nome de sistema)
UPDATE cargos
SET chave = 'profissional',
    nome  = CASE WHEN nome = 'Colaborador' THEN 'Profissional' ELSE nome END
WHERE chave = 'colaborador';

-- 3) Permissão do timesheet nos JSONs de módulos: "submeter" → "fechar"
UPDATE cargos
SET modulos = jsonb_set(
      modulos::jsonb,
      '{timesheet,acoes}',
      (
        SELECT COALESCE(jsonb_agg(CASE WHEN a = 'submeter' THEN 'fechar' ELSE a END), '[]'::jsonb)
        FROM jsonb_array_elements_text(modulos::jsonb -> 'timesheet' -> 'acoes') AS a
      )
    )::json
WHERE modulos::jsonb -> 'timesheet' -> 'acoes' ? 'submeter';

-- 4) Cadastro de Pessoas: gera uma Pessoa para cada Member e vincula
INSERT INTO pessoas (id, "empresaId", nome, email, "avatarUrl", "camposPersonalizados", ativo, "criadoEm")
SELECT gen_random_uuid(), m."empresaId", m.nome, m.email, m."avatarUrl", '{}', m.ativo, m."criadoEm"
FROM members m
WHERE m."pessoaId" IS NULL;

UPDATE members m
SET "pessoaId" = p.id
FROM pessoas p
WHERE m."pessoaId" IS NULL
  AND p."empresaId" = m."empresaId"
  AND p.email = m.email;

-- 5) Unificação Organização → Cadastro de Clientes
--    5a. Copia dados formais para os clientes vinculados
UPDATE clientes c
SET "razaoSocial"  = COALESCE(c."razaoSocial", o."razaoSocial"),
    "nomeFantasia" = COALESCE(c."nomeFantasia", o."nomeFantasia"),
    cnpj           = COALESCE(c.cnpj, o.cnpj)
FROM organizacoes o
WHERE c."organizacaoId" = o.id;

--    5b. Endereço legado (texto livre) vira ClienteEndereco
INSERT INTO cliente_enderecos (id, "clienteId", rotulo, logradouro, principal)
SELECT gen_random_uuid(), c.id, 'Principal', o.endereco, true
FROM clientes c
JOIN organizacoes o ON o.id = c."organizacaoId"
WHERE o.endereco IS NOT NULL AND o.endereco <> '';

--    5c. Contatos da organização passam a apontar para o cliente
UPDATE contatos ct
SET "clienteId" = c.id
FROM clientes c
WHERE ct."organizacaoId" = c."organizacaoId"
  AND ct."clienteId" IS NULL
  AND c."organizacaoId" IS NOT NULL;

-- 6) Responsáveis de time: líder único legado vira primeira linha do N:N
INSERT INTO time_responsaveis ("timeId", "memberId")
SELECT t.id, t."liderId"
FROM times t
WHERE t."liderId" IS NOT NULL
ON CONFLICT DO NOTHING;

COMMIT;

-- Observações:
--  * Organizações SEM cliente vinculado não são migradas automaticamente —
--    decidir com a cliente se viram um Cliente novo (tipo "interno"?) ou se
--    são descartadas. Consulta de conferência:
--      SELECT o.* FROM organizacoes o
--      LEFT JOIN clientes c ON c."organizacaoId" = o.id
--      WHERE c.id IS NULL;
--  * `members.modalidade` nasce NULL — preencher via UI (relatório de
--    usuários ativos/remotos mostra "não informado" até lá).
