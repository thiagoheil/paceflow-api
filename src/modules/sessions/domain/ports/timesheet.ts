// ============================================================================
// Port de TIMESHEET — fechamento de relatório e resumo do período.
// (O CRUD de sessões usa SessaoRepositoryPort de index.ts.)
// ============================================================================
import { TimesheetStatus } from "../entities/sessao.entity";

export interface ResumoLinha {
  minutos: number;
  horas: number;
}

export interface ResumoPorDia extends ResumoLinha {
  data: string; // YYYY-MM-DD
}

export interface ResumoPorCard extends ResumoLinha {
  cardId: string | null; // null = sessões sem card
  cardTitulo: string | null;
  clienteNome: string;
  projetoNome: string | null;
  sessoes: number;
}

export interface ResumoPorProjeto extends ResumoLinha {
  projetoId: string | null; // null = sem projeto
  projetoNome: string | null;
  clienteNome: string;
}

export interface ResumoPorCliente extends ResumoLinha {
  clienteId: string;
  clienteNome: string;
  clienteCor: string;
}

/** Resumo do timesheet do membro no período — alimenta cards e gráficos. */
export interface ResumoTimesheet {
  from: string;
  to: string;
  memberId: string;
  statusAgregado: TimesheetStatus;
  totalMinutos: number;
  totalHoras: number;
  totalSessoes: number;
  porDia: ResumoPorDia[];
  porCard: ResumoPorCard[];
  porProjeto: ResumoPorProjeto[];
  porCliente: ResumoPorCliente[];
}

export interface TimesheetPort {
  /** Status distintos das sessões do membro no período (base do agregado). */
  listStatuses(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
  ): Promise<TimesheetStatus[]>;
  /**
   * Move as sessões do período que estão em `deStatus` para `paraStatus`
   * — atômico; devolve quantas mudaram (as demais permanecem como estão).
   */
  setStatusPeriodo(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
    deStatus: TimesheetStatus,
    paraStatus: TimesheetStatus,
  ): Promise<number>;
  resumo(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
  ): Promise<ResumoTimesheet>;
}
export const TIMESHEET_PORT = Symbol("TIMESHEET_PORT");
