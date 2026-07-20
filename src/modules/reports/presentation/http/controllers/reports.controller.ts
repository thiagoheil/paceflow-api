import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  GetActiveUsersReportUseCase,
  GetHoursReportUseCase,
} from "../../../application/use-cases/reports.use-cases";
import { ActiveUsersQueryDto, HoursReportQueryDto } from "../dtos/reports.dtos";

/** Relatórios com filtro de período. O escopo do cargo se aplica no domínio. */
@Controller("reports")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ReportsController {
  constructor(
    private readonly hoursReport: GetHoursReportUseCase,
    private readonly activeUsersReport: GetActiveUsersReportUseCase,
  ) {}

  @Get("hours")
  @RequirePermission("relatorios.ver")
  hours(@CurrentSession() session: SessionTokenPayload, @Query() query: HoursReportQueryDto) {
    return this.hoursReport.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      from: query.from,
      to: query.to,
      groupBy: query.groupBy,
      clienteId: query.clienteId,
      projetoId: query.projetoId,
    });
  }

  @Get("active-users")
  @RequirePermission("relatorios.ver")
  activeUsers(@CurrentSession() session: SessionTokenPayload, @Query() query: ActiveUsersQueryDto) {
    return this.activeUsersReport.execute({
      empresaId: session.empresaId,
      memberId: session.memberId,
      from: query.from,
      to: query.to,
      modalidade: query.modalidade,
      somenteComAtividade: query.somenteComAtividade === "true",
    });
  }
}
