/**
 * Orquestra a checagem de limites do contrato para criar/editar sessão:
 * busca o consumo relevante (mês + semana da data), as liberações do mês e a
 * política da empresa, e delega a decisão ao domain service `avaliarRegistro`.
 */
import { addDaysYmd, monthKey, monthRange, weekKey } from "../../domain/services/date-utils";
import { avaliarRegistro, MembroContrato } from "../../domain/services/limites";
import {
  ConfirmacaoNecessariaError,
  LimiteExcedidoError,
} from "../../domain/errors/sessions.errors";
import type {
  EmpresaConfigPort,
  LiberacaoLookupPort,
  SessaoRepositoryPort,
} from "../../domain/ports";

export interface VerificarLimitesDeps {
  sessoes: SessaoRepositoryPort;
  liberacoes: LiberacaoLookupPort;
  empresaConfig: EmpresaConfigPort;
}

export async function verificarLimites(
  deps: VerificarLimitesDeps,
  args: {
    empresaId: string;
    membro: MembroContrato;
    data: string; // YYYY-MM-DD
    projetoId?: string;
    projetoNome?: string;
    minutosNovos: number;
    /** true → aceita registro excedente quando a empresa NÃO bloqueia */
    force: boolean;
    /** Em edição: exclui a própria sessão do consumo */
    excluirSessaoId?: string;
  },
): Promise<void> {
  // Contrato fixo nunca bloqueia — evita as consultas.
  if (args.membro.contratoTipo === "fixo") return;

  // Janela que cobre o mês (competência) e a semana da data.
  const mes = monthRange(args.data);
  const semanaInicio = weekKey(args.data);
  const semanaFim = addDaysYmd(semanaInicio, 6);
  const from = semanaInicio < mes.from ? semanaInicio : mes.from;
  const to = semanaFim > mes.to ? semanaFim : mes.to;

  const existentes = (
    await deps.sessoes.listByResponsavelEntre(args.empresaId, args.membro.id, from, to)
  ).filter((s) => s.id !== args.excluirSessaoId);
  const liberacoes = await deps.liberacoes.listFor(
    args.empresaId,
    args.membro.id,
    monthKey(args.data),
  );
  const bloquearAoExceder = await deps.empresaConfig.bloquearAoExceder(args.empresaId);

  const avaliacao = avaliarRegistro({
    membro: args.membro,
    sessoes: existentes,
    liberacoes,
    data: args.data,
    projetoId: args.projetoId,
    projetoNome: args.projetoNome,
    minutosNovos: args.minutosNovos,
    bloquearAoExceder,
  });

  if (!avaliacao.excede) return;
  const mensagem = avaliacao.mensagem ?? "Limite de horas excedido.";
  if (avaliacao.bloquear) throw new LimiteExcedidoError(mensagem);
  if (!args.force) throw new ConfirmacaoNecessariaError(mensagem);
}
