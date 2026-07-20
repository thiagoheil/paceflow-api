/**
 * Regras de limite de horas do contrato — domain service PURO, portado da
 * referência funcional do frontend (honeycomb-hub/src/lib/limites.ts).
 * O vínculo com projeto aqui é canônico por FK (projetoId).
 */
import { monthKey, weekKey } from "./date-utils";

/** Recorte mínimo de sessão necessário para computar consumo. */
export interface ConsumoSessao {
  responsavelId: string;
  data: string; // YYYY-MM-DD
  duracao: number; // minutos
  projetoId?: string;
}

/** Recorte do contrato do membro (fonte única de limite). */
export interface MembroContrato {
  id: string;
  contratoTipo: "horista" | "fixo";
  contratoPeriodo: "mensal" | "semanal";
  contratoHorasLimite: number;
}

/** Horas extras liberadas para membro+projeto+competência. */
export interface Liberacao {
  membroId: string;
  projetoId: string;
  competencia: string; // YYYY-MM
  horas: number;
}

/** Horas consumidas por um membro num mês (opcionalmente por projeto). */
export function consumoMes(
  sessoes: ConsumoSessao[],
  args: { membroId: string; competencia: string; projetoId?: string },
): number {
  const min = sessoes.reduce((acc, s) => {
    if (s.responsavelId !== args.membroId) return acc;
    if (monthKey(s.data) !== args.competencia) return acc;
    if (args.projetoId != null && s.projetoId !== args.projetoId) return acc;
    return acc + s.duracao;
  }, 0);
  return min / 60;
}

/** Horas consumidas por um membro numa semana (opcionalmente por projeto). */
export function consumoSemana(
  sessoes: ConsumoSessao[],
  args: { membroId: string; semanaInicio: string; projetoId?: string },
): number {
  const min = sessoes.reduce((acc, s) => {
    if (s.responsavelId !== args.membroId) return acc;
    if (weekKey(s.data) !== args.semanaInicio) return acc;
    if (args.projetoId != null && s.projetoId !== args.projetoId) return acc;
    return acc + s.duracao;
  }, 0);
  return min / 60;
}

/** Limite de horas do contrato no período vigente (horista). 0 = fixo/sem limite. */
export function limiteContrato(membro: MembroContrato): {
  periodo: "mensal" | "semanal";
  horas: number;
} {
  if (membro.contratoTipo === "fixo") return { periodo: "mensal", horas: 0 };
  return { periodo: membro.contratoPeriodo, horas: membro.contratoHorasLimite };
}

/** Soma das horas liberadas (extra) de um membro num projeto/mês. */
export function liberacaoProjeto(
  liberacoes: Liberacao[] | undefined,
  args: { membroId: string; competencia: string; projetoId: string },
): number {
  return (liberacoes ?? [])
    .filter(
      (l) =>
        l.membroId === args.membroId &&
        l.competencia === args.competencia &&
        l.projetoId === args.projetoId,
    )
    .reduce((a, l) => a + l.horas, 0);
}

export interface RegistroAvaliacao {
  /** Pode registrar (false só quando bloquear=true e excede) */
  ok: boolean;
  /** Ultrapassa algum limite */
  excede: boolean;
  bloquear: boolean;
  mensagem?: string;
}

/**
 * Avalia se um novo registro de horas respeita os limites do membro:
 *  - limite geral do contrato (mensal/semanal) — só horista;
 *  - liberação do projeto no mês (se houver liberação cadastrada).
 * Contrato fixo nunca bloqueia.
 */
export function avaliarRegistro(args: {
  membro: MembroContrato | undefined;
  sessoes: ConsumoSessao[];
  liberacoes: Liberacao[] | undefined;
  data: string; // YYYY-MM-DD
  projetoId?: string;
  projetoNome?: string; // só para a mensagem
  minutosNovos: number;
  bloquearAoExceder: boolean;
}): RegistroAvaliacao {
  const { membro, sessoes, liberacoes, data, projetoId, projetoNome, minutosNovos } = args;
  if (!membro || membro.contratoTipo === "fixo") {
    return { ok: true, excede: false, bloquear: false };
  }

  const novas = minutosNovos / 60;
  const { periodo, horas: limiteGeral } = limiteContrato(membro);
  const competencia = monthKey(data);

  const motivos: string[] = [];

  // Limite geral do período do contrato
  if (limiteGeral > 0) {
    const consumoGeral =
      periodo === "mensal"
        ? consumoMes(sessoes, { membroId: membro.id, competencia })
        : consumoSemana(sessoes, { membroId: membro.id, semanaInicio: weekKey(data) });
    if (consumoGeral + novas > limiteGeral + 1e-6) {
      motivos.push(
        `limite ${periodo} de ${limiteGeral}h (já ${consumoGeral.toFixed(1)}h + ${novas.toFixed(1)}h)`,
      );
    }
  }

  // Liberação específica do projeto no mês (se existir uma liberação cadastrada)
  if (projetoId) {
    const liberado = liberacaoProjeto(liberacoes, {
      membroId: membro.id,
      competencia,
      projetoId,
    });
    if (liberado > 0) {
      const consumoProj = consumoMes(sessoes, { membroId: membro.id, competencia, projetoId });
      if (consumoProj + novas > liberado + 1e-6) {
        motivos.push(
          `liberação do projeto "${projetoNome ?? projetoId}" de ${liberado}h (já ${consumoProj.toFixed(1)}h + ${novas.toFixed(1)}h)`,
        );
      }
    }
  }

  if (motivos.length === 0) return { ok: true, excede: false, bloquear: false };
  const mensagem = `Excede ${motivos.join(" e ")}.`;
  return { ok: !args.bloquearAoExceder, excede: true, bloquear: args.bloquearAoExceder, mensagem };
}
