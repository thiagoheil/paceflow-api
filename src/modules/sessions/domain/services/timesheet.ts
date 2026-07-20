/**
 * Timesheet semanal — domain services PUROS.
 * O timesheet não é entidade persistida: é a agregação das sessões do membro
 * na semana; o status agregado é o MENOS avançado entre as sessões.
 */
import { TimesheetStatus } from "../entities/sessao.entity";
import { TransicaoInvalidaError } from "../errors/sessions.errors";

export const TIMESHEET_ORDEM: readonly TimesheetStatus[] = [
  "rascunho",
  "fechada",
  "aprovada",
  "faturada",
] as const;

/** Status agregado da semana: o menos avançado; sem sessões → rascunho. */
export function statusAgregado(statuses: TimesheetStatus[]): TimesheetStatus {
  if (statuses.length === 0) return "rascunho";
  return TIMESHEET_ORDEM[Math.min(...statuses.map((s) => TIMESHEET_ORDEM.indexOf(s)))];
}

export interface RegraTransicao {
  /** Permissão exigida do solicitante (ex.: "timesheet.aprovar") */
  permissao: string;
  /** true → só o próprio membro da semana pode executar (submissão) */
  somenteProprio: boolean;
}

// "Fechar relatório" (ex-"submeter"): o membro fecha o próprio período.
const TRANSICOES: Record<string, RegraTransicao> = {
  "rascunho->fechada": { permissao: "timesheet.fechar", somenteProprio: true },
  "fechada->aprovada": { permissao: "timesheet.aprovar", somenteProprio: false },
  "fechada->rascunho": { permissao: "timesheet.aprovar", somenteProprio: false }, // reabertura/rejeição
  "aprovada->faturada": { permissao: "timesheet.faturar", somenteProprio: false },
};

/**
 * Valida a transição contra o status agregado ATUAL da semana e devolve a
 * regra (permissão exigida). Lança ConflictError se a transição não existir.
 */
export function validarTransicao(atual: TimesheetStatus, novo: TimesheetStatus): RegraTransicao {
  const regra = TRANSICOES[`${atual}->${novo}`];
  if (!regra) throw new TransicaoInvalidaError(atual, novo);
  return regra;
}
