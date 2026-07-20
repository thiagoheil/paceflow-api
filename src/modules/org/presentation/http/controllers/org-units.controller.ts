import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  CreateOrgUnitUseCase,
  DeleteOrgUnitUseCase,
  ListOrgUnitsUseCase,
  SetUnidadeResponsaveisUseCase,
  UpdateOrgUnitUseCase,
} from "../../../application/use-cases/org-units.use-cases";
import { CreateOrgUnitDto, SetResponsaveisDto, UpdateOrgUnitDto } from "../dtos/org.dtos";

/** Cadastro de Organização — organograma dinâmico da empresa. */
@Controller("org-units")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class OrgUnitsController {
  constructor(
    private readonly listUnits: ListOrgUnitsUseCase,
    private readonly createUnit: CreateOrgUnitUseCase,
    private readonly updateUnit: UpdateOrgUnitUseCase,
    private readonly deleteUnit: DeleteOrgUnitUseCase,
    private readonly setResponsaveis: SetUnidadeResponsaveisUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(@CurrentSession() session: SessionTokenPayload) {
    return this.listUnits.execute({ empresaId: session.empresaId });
  }

  @Post()
  @RequirePermission("cadastros.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateOrgUnitDto) {
    return this.createUnit.execute({ empresaId: session.empresaId, ...dto });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateOrgUnitDto,
  ) {
    return this.updateUnit.execute({ empresaId: session.empresaId, id, ...dto });
  }

  @Delete(":id")
  @RequirePermission("cadastros.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteUnit.execute({ empresaId: session.empresaId, id });
  }

  @Put(":id/responsibles")
  @RequirePermission("cadastros.editar")
  responsibles(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: SetResponsaveisDto,
  ) {
    return this.setResponsaveis.execute({
      empresaId: session.empresaId,
      unidadeId: id,
      memberIds: dto.memberIds,
    });
  }
}
