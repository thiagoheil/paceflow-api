import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  CreateLabelUseCase,
  DeleteLabelUseCase,
  ListLabelsUseCase,
  UpdateLabelUseCase,
} from "../../../application/use-cases/labels.use-cases";
import { CreateLabelDto, UpdateLabelDto } from "../dtos/catalogs.dtos";

/** Cadastro de Labels — escopo por board OU por cliente/organização. */
@Controller("labels")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class LabelsController {
  constructor(
    private readonly listLabels: ListLabelsUseCase,
    private readonly createLabel: CreateLabelUseCase,
    private readonly updateLabel: UpdateLabelUseCase,
    private readonly deleteLabel: DeleteLabelUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(
    @CurrentSession() session: SessionTokenPayload,
    @Query("boardId") boardId?: string,
    @Query("clienteId") clienteId?: string,
  ) {
    return this.listLabels.execute({ empresaId: session.empresaId, boardId, clienteId });
  }

  @Post()
  @RequirePermission("cadastros.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateLabelDto) {
    return this.createLabel.execute({ empresaId: session.empresaId, ...dto, cor: dto.cor ?? "" });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateLabelDto,
  ) {
    return this.updateLabel.execute({ empresaId: session.empresaId, id, ...dto });
  }

  @Delete(":id")
  @RequirePermission("cadastros.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteLabel.execute({ empresaId: session.empresaId, id });
  }
}
