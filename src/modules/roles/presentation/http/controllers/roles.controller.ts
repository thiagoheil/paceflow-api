import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import { ListRolesUseCase } from "../../../application/use-cases/list-roles.use-case";
import { CreateRoleUseCase } from "../../../application/use-cases/create-role.use-case";
import { UpdateRoleUseCase } from "../../../application/use-cases/update-role.use-case";
import { DeleteRoleUseCase } from "../../../application/use-cases/delete-role.use-case";
import { CreateRoleDto, UpdateRoleDto } from "../dtos/roles.dtos";

/**
 * Controller fino: empresaId vem SEMPRE da sessão (nunca do payload).
 * "profiles" é a rota canônica (Perfil e Permissões); "roles" fica como
 * alias de compatibilidade até o frontend migrar.
 */
@Controller(["profiles", "roles"])
@UseGuards(JwtAuthGuard, PermissionGuard)
export class RolesController {
  constructor(
    private readonly listRoles: ListRolesUseCase,
    private readonly createRole: CreateRoleUseCase,
    private readonly updateRole: UpdateRoleUseCase,
    private readonly deleteRole: DeleteRoleUseCase,
  ) {}

  @Get()
  @RequirePermission("config.ver")
  list(@CurrentSession() session: SessionTokenPayload) {
    return this.listRoles.execute({ empresaId: session.empresaId });
  }

  @Post()
  @RequirePermission("config.editar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateRoleDto) {
    return this.createRole.execute({
      empresaId: session.empresaId,
      nome: dto.nome,
      modulos: dto.modulos,
    });
  }

  @Patch(":id")
  @RequirePermission("config.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.updateRole.execute({
      empresaId: session.empresaId,
      id,
      nome: dto.nome,
      modulos: dto.modulos,
      ativo: dto.ativo,
    });
  }

  @Delete(":id")
  @RequirePermission("config.editar")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteRole.execute({ empresaId: session.empresaId, id });
  }
}
