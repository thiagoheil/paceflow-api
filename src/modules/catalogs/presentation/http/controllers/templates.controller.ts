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
  CreateTemplateUseCase,
  DeleteTemplateUseCase,
  ListTemplatesUseCase,
  UpdateTemplateUseCase,
} from "../../../application/use-cases/templates.use-cases";
import { CreateTemplateDto, UpdateTemplateDto } from "../dtos/catalogs.dtos";

/** Cadastro de Templates de card — da empresa (opcionalmente por cliente). */
@Controller("card-templates")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TemplatesController {
  constructor(
    private readonly listTemplates: ListTemplatesUseCase,
    private readonly createTemplate: CreateTemplateUseCase,
    private readonly updateTemplate: UpdateTemplateUseCase,
    private readonly deleteTemplate: DeleteTemplateUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query("clienteId") clienteId?: string) {
    return this.listTemplates.execute({ empresaId: session.empresaId, clienteId });
  }

  @Post()
  @RequirePermission("cadastros.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateTemplateDto) {
    return this.createTemplate.execute({ empresaId: session.empresaId, ...dto });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateTemplateDto,
  ) {
    return this.updateTemplate.execute({ empresaId: session.empresaId, id, ...dto });
  }

  @Delete(":id")
  @RequirePermission("cadastros.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteTemplate.execute({ empresaId: session.empresaId, id });
  }
}
