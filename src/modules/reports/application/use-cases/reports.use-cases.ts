import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import type {
  ActiveUserRow,
  HoursGroupBy,
  HoursReport,
  ModalidadeTrabalho,
  ReportScopePort,
  ReportsQueryPort,
} from "../../domain/ports";

/** Relatórios com filtro de período — o escopo do cargo SEMPRE se aplica. */

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;
const MODULO_RELATORIOS = "relatorios";

function validarPeriodo(from: string, to: string): void {
  if (!RE_DATA.test(from) || !RE_DATA.test(to)) {
    throw new ValidationError("Período inválido: use datas YYYY-MM-DD.", "PERIODO_INVALIDO");
  }
  if (from > to) {
    throw new ValidationError('"from" deve ser anterior ou igual a "to".', "PERIODO_INVALIDO");
  }
}

export interface HoursReportInput {
  empresaId: string;
  /** Membro da sessão — base do escopo de dados */
  memberId: string;
  from: string;
  to: string;
  groupBy: HoursGroupBy;
  clienteId?: string;
  projetoId?: string;
}

export class GetHoursReportUseCase implements UseCase<HoursReportInput, HoursReport> {
  constructor(
    private readonly reports: ReportsQueryPort,
    private readonly scope: ReportScopePort,
  ) {}

  async execute(input: HoursReportInput): Promise<HoursReport> {
    validarPeriodo(input.from, input.to);
    const membrosVisiveis = await this.scope.visibleMemberIds(
      input.empresaId,
      input.memberId,
      MODULO_RELATORIOS,
    );
    return this.reports.hours(input.empresaId, {
      from: input.from,
      to: input.to,
      groupBy: input.groupBy,
      clienteId: input.clienteId,
      projetoId: input.projetoId,
      membrosVisiveis,
    });
  }
}

export interface ActiveUsersInput {
  empresaId: string;
  memberId: string;
  from: string;
  to: string;
  modalidade?: ModalidadeTrabalho;
  somenteComAtividade?: boolean;
}

export class GetActiveUsersReportUseCase implements UseCase<ActiveUsersInput, ActiveUserRow[]> {
  constructor(
    private readonly reports: ReportsQueryPort,
    private readonly scope: ReportScopePort,
  ) {}

  async execute(input: ActiveUsersInput): Promise<ActiveUserRow[]> {
    validarPeriodo(input.from, input.to);
    const membrosVisiveis = await this.scope.visibleMemberIds(
      input.empresaId,
      input.memberId,
      MODULO_RELATORIOS,
    );
    return this.reports.activeUsers(input.empresaId, {
      from: input.from,
      to: input.to,
      modalidade: input.modalidade,
      somenteComAtividade: input.somenteComAtividade,
      membrosVisiveis,
    });
  }
}
