import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  REQUESTER_PERMISSIONS,
  type RequesterPermissionsPort,
} from "../domain/ports";
import { TIMESHEET_PORT, type TimesheetPort } from "../domain/ports/timesheet";
import {
  ApproveTimesheetUseCase,
  CloseTimesheetUseCase,
  GetTimesheetSummaryUseCase,
  ReopenTimesheetUseCase,
} from "../application/use-cases/timesheet.use-cases";
import {
  RequesterPermissionsPrismaResolver,
  TimesheetPrismaAdapter,
} from "../infrastructure/persistence/prisma/timesheet.prisma.adapter";
import { TimesheetController } from "./http/controllers/timesheet.controller";

/**
 * Timesheet (fechar relatório/resumo). O CRUD de sessões entra aqui quando a
 * fase 2 do módulo for composta.
 */
@Module({
  imports: [AuthModule],
  controllers: [TimesheetController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: TIMESHEET_PORT, useClass: TimesheetPrismaAdapter },
    { provide: REQUESTER_PERMISSIONS, useClass: RequesterPermissionsPrismaResolver },
    // Use cases
    {
      provide: GetTimesheetSummaryUseCase,
      inject: [TIMESHEET_PORT, REQUESTER_PERMISSIONS],
      useFactory: (timesheet: TimesheetPort, permissoes: RequesterPermissionsPort) =>
        new GetTimesheetSummaryUseCase(timesheet, permissoes),
    },
    {
      provide: CloseTimesheetUseCase,
      inject: [TIMESHEET_PORT, REQUESTER_PERMISSIONS],
      useFactory: (timesheet: TimesheetPort, permissoes: RequesterPermissionsPort) =>
        new CloseTimesheetUseCase(timesheet, permissoes),
    },
    {
      provide: ReopenTimesheetUseCase,
      inject: [TIMESHEET_PORT, REQUESTER_PERMISSIONS],
      useFactory: (timesheet: TimesheetPort, permissoes: RequesterPermissionsPort) =>
        new ReopenTimesheetUseCase(timesheet, permissoes),
    },
    {
      provide: ApproveTimesheetUseCase,
      inject: [TIMESHEET_PORT, REQUESTER_PERMISSIONS],
      useFactory: (timesheet: TimesheetPort, permissoes: RequesterPermissionsPort) =>
        new ApproveTimesheetUseCase(timesheet, permissoes),
    },
  ],
})
export class SessionsModule {}
