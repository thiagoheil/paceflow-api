import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import { CARGO_REPOSITORY, type CargoRepositoryPort } from "../domain/ports";
import { ListRolesUseCase } from "../application/use-cases/list-roles.use-case";
import { CreateRoleUseCase } from "../application/use-cases/create-role.use-case";
import { UpdateRoleUseCase } from "../application/use-cases/update-role.use-case";
import { DeleteRoleUseCase } from "../application/use-cases/delete-role.use-case";
import { CargoPrismaRepository } from "../infrastructure/persistence/prisma/cargo.prisma.repository";
import { RolesController } from "./http/controllers/roles.controller";

/** Composição do módulo: liga o PORT (Symbol) ao adapter Prisma. */
@Module({
  imports: [AuthModule], // JwtAuthGuard + TOKEN_SERVICE
  controllers: [RolesController],
  providers: [
    { provide: CARGO_REPOSITORY, useClass: CargoPrismaRepository },
    PermissionGuard,
    {
      provide: ListRolesUseCase,
      inject: [CARGO_REPOSITORY],
      useFactory: (cargos: CargoRepositoryPort) => new ListRolesUseCase(cargos),
    },
    {
      provide: CreateRoleUseCase,
      inject: [CARGO_REPOSITORY],
      useFactory: (cargos: CargoRepositoryPort) => new CreateRoleUseCase(cargos),
    },
    {
      provide: UpdateRoleUseCase,
      inject: [CARGO_REPOSITORY],
      useFactory: (cargos: CargoRepositoryPort) => new UpdateRoleUseCase(cargos),
    },
    {
      provide: DeleteRoleUseCase,
      inject: [CARGO_REPOSITORY],
      useFactory: (cargos: CargoRepositoryPort) => new DeleteRoleUseCase(cargos),
    },
  ],
})
export class RolesModule {}
