import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  REPORT_SCOPE,
  REPORTS_QUERY,
  type ReportScopePort,
  type ReportsQueryPort,
} from "../domain/ports";
import {
  GetActiveUsersReportUseCase,
  GetHoursReportUseCase,
} from "../application/use-cases/reports.use-cases";
import {
  ReportScopeAdapter,
  ReportsPrismaAdapter,
} from "../infrastructure/persistence/prisma/reports.prisma.adapter";
import { ReportsController } from "./http/controllers/reports.controller";

/** Relatórios de horas e usuários ativos/remotos com filtro de período. */
@Module({
  imports: [AuthModule],
  controllers: [ReportsController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: REPORTS_QUERY, useClass: ReportsPrismaAdapter },
    { provide: REPORT_SCOPE, useClass: ReportScopeAdapter },
    // Use cases
    {
      provide: GetHoursReportUseCase,
      inject: [REPORTS_QUERY, REPORT_SCOPE],
      useFactory: (reports: ReportsQueryPort, scope: ReportScopePort) =>
        new GetHoursReportUseCase(reports, scope),
    },
    {
      provide: GetActiveUsersReportUseCase,
      inject: [REPORTS_QUERY, REPORT_SCOPE],
      useFactory: (reports: ReportsQueryPort, scope: ReportScopePort) =>
        new GetActiveUsersReportUseCase(reports, scope),
    },
  ],
})
export class ReportsModule {}
