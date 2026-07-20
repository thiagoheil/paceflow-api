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
  CreateCampoUseCase,
  DeleteCampoUseCase,
  ListCamposUseCase,
  UpdateCampoUseCase,
} from "../../../application/use-cases/campos.use-cases";
import { CreateCampoDto, UpdateCampoDto } from "../dtos/people.dtos";

/** Definições dos campos dinâmicos do Cadastro de Pessoas (admin). */
@Controller("custom-fields")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class CustomFieldsController {
  constructor(
    private readonly listCampos: ListCamposUseCase,
    private readonly createCampo: CreateCampoUseCase,
    private readonly updateCampo: UpdateCampoUseCase,
    private readonly deleteCampo: DeleteCampoUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query("entidade") entidade?: string) {
    return this.listCampos.execute({ empresaId: session.empresaId, entidade });
  }

  @Post()
  @RequirePermission("cadastros.editar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateCampoDto) {
    return this.createCampo.execute({ empresaId: session.empresaId, ...dto });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateCampoDto,
  ) {
    return this.updateCampo.execute({ empresaId: session.empresaId, id, ...dto });
  }

  @Delete(":id")
  @RequirePermission("cadastros.editar")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteCampo.execute({ empresaId: session.empresaId, id });
  }
}
