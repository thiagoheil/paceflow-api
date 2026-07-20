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
  CreateRecursoUseCase,
  DeleteRecursoUseCase,
  ListRecursosUseCase,
  UpdateRecursoUseCase,
} from "../../../application/use-cases/recursos.use-cases";
import { CreateRecursoDto, UpdateRecursoDto } from "../dtos/people.dtos";

/** Cadastro de Recursos — todo recurso exige uma Pessoa. */
@Controller("resources")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ResourcesController {
  constructor(
    private readonly listRecursos: ListRecursosUseCase,
    private readonly createRecurso: CreateRecursoUseCase,
    private readonly updateRecurso: UpdateRecursoUseCase,
    private readonly deleteRecurso: DeleteRecursoUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query("pessoaId") pessoaId?: string) {
    return this.listRecursos.execute({ empresaId: session.empresaId, pessoaId });
  }

  @Post()
  @RequirePermission("cadastros.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateRecursoDto) {
    return this.createRecurso.execute({ empresaId: session.empresaId, ...dto });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateRecursoDto,
  ) {
    return this.updateRecurso.execute({ empresaId: session.empresaId, id, ...dto });
  }

  @Delete(":id")
  @RequirePermission("cadastros.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteRecurso.execute({ empresaId: session.empresaId, id });
  }
}
