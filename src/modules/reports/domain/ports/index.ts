// ============================================================================
// Ports do módulo reports — agregações de leitura com filtro de período.
// Todo relatório respeita o ESCOPO de dados do cargo (todos/times/próprio).
// ============================================================================

export type HoursGroupBy = "cliente" | "projeto" | "membro" | "dia" | "card";

export interface HoursReportFiltros {
  from: string; // YYYY-MM-DD inclusive
  to: string;
  groupBy: HoursGroupBy;
  clienteId?: string;
  projetoId?: string;
  /** "todos" ou a lista de membros visíveis ao solicitante (escopo) */
  membrosVisiveis: "todos" | string[];
}

export interface HoursReportLinha {
  /** id da dimensão (clienteId/projetoId/membroId/cardId) ou a data no groupBy=dia */
  id: string | null;
  nome: string;
  cor?: string;
  minutos: number;
  horas: number;
  sessoes: number;
}

export interface HoursReport {
  from: string;
  to: string;
  groupBy: HoursGroupBy;
  totalMinutos: number;
  totalHoras: number;
  totalSessoes: number;
  linhas: HoursReportLinha[];
}

export type ModalidadeTrabalho = "presencial" | "remoto" | "hibrido";

export interface ActiveUserRow {
  memberId: string;
  nome: string;
  email: string;
  cargoNome: string;
  modalidade: ModalidadeTrabalho | null;
  timeNome: string | null;
  minutos: number;
  horas: number;
  diasAtivos: number;
  ultimaAtividade: string | null; // YYYY-MM-DD
}

export interface ActiveUsersFiltros {
  from: string;
  to: string;
  modalidade?: ModalidadeTrabalho;
  /** true = só quem registrou horas no período */
  somenteComAtividade?: boolean;
  membrosVisiveis: "todos" | string[];
}

export interface ReportsQueryPort {
  hours(empresaId: string, filtros: HoursReportFiltros): Promise<HoursReport>;
  activeUsers(empresaId: string, filtros: ActiveUsersFiltros): Promise<ActiveUserRow[]>;
}
export const REPORTS_QUERY = Symbol("REPORTS_QUERY");

/** Escopo de dados de pessoas (adapter delega ao ScopeService do shared). */
export interface ReportScopePort {
  visibleMemberIds(
    empresaId: string,
    memberId: string,
    moduleKey: string,
  ): Promise<"todos" | string[]>;
}
export const REPORT_SCOPE = Symbol("REPORT_SCOPE");
