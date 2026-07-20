import { ForbiddenError, ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import { TimesheetStatus } from "../../domain/entities/sessao.entity";
import { statusAgregado, validarTransicao } from "../../domain/services/timesheet";
import { temPermissao, type RequesterPermissionsPort } from "../../domain/ports";
import type { ResumoTimesheet, TimesheetPort } from "../../domain/ports/timesheet";

/**
 * Use cases do timesheet semanal: "fechar relatório" (ex-submeter), reabrir e
 * resumo do período (cards + horas + séries para gráficos).
 */

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;

function validarPeriodo(from: string, to: string): void {
  if (!RE_DATA.test(from) || !RE_DATA.test(to)) {
    throw new ValidationError("Período inválido: use datas YYYY-MM-DD.", "PERIODO_INVALIDO");
  }
  if (from > to) {
    throw new ValidationError('"from" deve ser anterior ou igual a "to".', "PERIODO_INVALIDO");
  }
}

export interface TimesheetPeriodoInput {
  empresaId: string;
  /** Membro da sessão (solicitante) */
  memberId: string;
  /** Dono do timesheet; omitido = o próprio solicitante */
  targetMemberId?: string;
  from: string;
  to: string;
}

export class GetTimesheetSummaryUseCase implements UseCase<TimesheetPeriodoInput, ResumoTimesheet> {
  constructor(
    private readonly timesheet: TimesheetPort,
    private readonly permissoes: RequesterPermissionsPort,
  ) {}

  async execute(input: TimesheetPeriodoInput): Promise<ResumoTimesheet> {
    validarPeriodo(input.from, input.to);
    const target = input.targetMemberId ?? input.memberId;
    if (target !== input.memberId) {
      // Ver timesheet de terceiros exige papel de aprovador
      const rp = await this.permissoes.resolve(input.empresaId, input.memberId);
      if (!temPermissao(rp, "timesheet.aprovar")) {
        throw new ForbiddenError(
          "Sem permissão para ver o timesheet de outro membro.",
          "SEM_PERMISSAO",
        );
      }
    }
    return this.timesheet.resumo(input.empresaId, target, input.from, input.to);
  }
}

export interface MudancaStatusOutput {
  ok: true;
  status: TimesheetStatus;
  sessoesAfetadas: number;
}

/** Transição genérica validada pelo domínio (permissão + somenteProprio). */
async function aplicarTransicao(
  timesheet: TimesheetPort,
  permissoes: RequesterPermissionsPort,
  input: TimesheetPeriodoInput,
  novoStatus: TimesheetStatus,
): Promise<MudancaStatusOutput> {
  validarPeriodo(input.from, input.to);
  const target = input.targetMemberId ?? input.memberId;

  const statuses = await timesheet.listStatuses(input.empresaId, target, input.from, input.to);
  const atual = statusAgregado(statuses);
  const regra = validarTransicao(atual, novoStatus);

  if (regra.somenteProprio && target !== input.memberId) {
    throw new ForbiddenError(
      "Somente o próprio membro pode fechar o relatório do período.",
      "SOMENTE_PROPRIO",
    );
  }
  const rp = await permissoes.resolve(input.empresaId, input.memberId);
  if (!temPermissao(rp, regra.permissao)) {
    throw new ForbiddenError(`Permissão necessária: ${regra.permissao}.`, "SEM_PERMISSAO");
  }

  // Só as sessões no estado de ORIGEM mudam (aprovadas/faturadas ficam)
  const afetadas = await timesheet.setStatusPeriodo(
    input.empresaId,
    target,
    input.from,
    input.to,
    atual,
    novoStatus,
  );
  return { ok: true, status: novoStatus, sessoesAfetadas: afetadas };
}

/** "Fechar relatório" do período (ex-"submeter"). */
export class CloseTimesheetUseCase implements UseCase<TimesheetPeriodoInput, MudancaStatusOutput> {
  constructor(
    private readonly timesheet: TimesheetPort,
    private readonly permissoes: RequesterPermissionsPort,
  ) {}

  execute(input: TimesheetPeriodoInput): Promise<MudancaStatusOutput> {
    return aplicarTransicao(this.timesheet, this.permissoes, input, "fechada");
  }
}

/** Reabre o relatório fechado (rejeição do aprovador). */
export class ReopenTimesheetUseCase implements UseCase<TimesheetPeriodoInput, MudancaStatusOutput> {
  constructor(
    private readonly timesheet: TimesheetPort,
    private readonly permissoes: RequesterPermissionsPort,
  ) {}

  execute(input: TimesheetPeriodoInput): Promise<MudancaStatusOutput> {
    return aplicarTransicao(this.timesheet, this.permissoes, input, "rascunho");
  }
}

/** Aprova o relatório fechado. */
export class ApproveTimesheetUseCase implements UseCase<TimesheetPeriodoInput, MudancaStatusOutput> {
  constructor(
    private readonly timesheet: TimesheetPort,
    private readonly permissoes: RequesterPermissionsPort,
  ) {}

  execute(input: TimesheetPeriodoInput): Promise<MudancaStatusOutput> {
    return aplicarTransicao(this.timesheet, this.permissoes, input, "aprovada");
  }
}
