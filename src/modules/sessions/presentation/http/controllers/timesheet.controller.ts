import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  ApproveTimesheetUseCase,
  CloseTimesheetUseCase,
  GetTimesheetSummaryUseCase,
  ReopenTimesheetUseCase,
} from "../../../application/use-cases/timesheet.use-cases";
import { TimesheetPeriodoBodyDto, TimesheetPeriodoQueryDto } from "../dtos/timesheet.dtos";

/**
 * Timesheet do período: resumo (cards/horas/gráficos) e transições de status.
 * "Fechar relatório" substitui o antigo "submeter". As regras de permissão
 * fina (fechar/aprovar/somenteProprio) vivem no domínio, não aqui.
 */
@Controller("timesheet")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TimesheetController {
  constructor(
    private readonly getSummary: GetTimesheetSummaryUseCase,
    private readonly closeTimesheet: CloseTimesheetUseCase,
    private readonly reopenTimesheet: ReopenTimesheetUseCase,
    private readonly approveTimesheet: ApproveTimesheetUseCase,
  ) {}

  @Get("summary")
  @RequirePermission("timesheet.ver")
  summary(@CurrentSession() session: SessionTokenPayload, @Query() query: TimesheetPeriodoQueryDto) {
    return this.getSummary.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      targetMemberId: query.memberId,
      from: query.from,
      to: query.to,
    });
  }

  @Post("close")
  @HttpCode(200)
  @RequirePermission("timesheet.ver")
  close(@CurrentSession() session: SessionTokenPayload, @Body() dto: TimesheetPeriodoBodyDto) {
    return this.closeTimesheet.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      targetMemberId: dto.memberId,
      from: dto.from,
      to: dto.to,
    });
  }

  @Post("reopen")
  @HttpCode(200)
  @RequirePermission("timesheet.ver")
  reopen(@CurrentSession() session: SessionTokenPayload, @Body() dto: TimesheetPeriodoBodyDto) {
    return this.reopenTimesheet.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      targetMemberId: dto.memberId,
      from: dto.from,
      to: dto.to,
    });
  }

  @Post("approve")
  @HttpCode(200)
  @RequirePermission("timesheet.ver")
  approve(@CurrentSession() session: SessionTokenPayload, @Body() dto: TimesheetPeriodoBodyDto) {
    return this.approveTimesheet.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      targetMemberId: dto.memberId,
      from: dto.from,
      to: dto.to,
    });
  }
}
