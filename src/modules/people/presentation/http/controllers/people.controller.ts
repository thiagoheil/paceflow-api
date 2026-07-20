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
  CreatePessoaUseCase,
  DeletePessoaUseCase,
  GetPessoaUseCase,
  ListPessoasUseCase,
  UpdatePessoaUseCase,
} from "../../../application/use-cases/pessoas.use-cases";
import { CreatePessoaDto, ListPessoasQueryDto, UpdatePessoaDto } from "../dtos/people.dtos";

/** Cadastro de Pessoas — controller fino: empresaId SEMPRE da sessão. */
@Controller("people")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class PeopleController {
  constructor(
    private readonly listPessoas: ListPessoasUseCase,
    private readonly getPessoa: GetPessoaUseCase,
    private readonly createPessoa: CreatePessoaUseCase,
    private readonly updatePessoa: UpdatePessoaUseCase,
    private readonly deletePessoa: DeletePessoaUseCase,
  ) {}

  @Get()
  @RequirePermission("cadastros.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query() query: ListPessoasQueryDto) {
    return this.listPessoas.execute({
      empresaId: session.empresaId,
      busca: query.busca,
      ativo: query.ativo,
    });
  }

  @Get(":id")
  @RequirePermission("cadastros.ver")
  get(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.getPessoa.execute({ empresaId: session.empresaId, id });
  }

  @Post()
  @RequirePermission("cadastros.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreatePessoaDto) {
    return this.createPessoa.execute({ empresaId: session.empresaId, ...dto });
  }

  @Patch(":id")
  @RequirePermission("cadastros.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdatePessoaDto,
  ) {
    return this.updatePessoa.execute({
      empresaId: session.empresaId,
      id,
      nome: dto.nome,
      email: dto.email ?? undefined,
      telefone: dto.telefone ?? undefined,
      documento: dto.documento ?? undefined,
      avatarUrl: dto.avatarUrl ?? undefined,
      observacoes: dto.observacoes ?? undefined,
      camposPersonalizados: dto.camposPersonalizados,
      ativo: dto.ativo,
    });
  }

  @Delete(":id")
  @RequirePermission("cadastros.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deletePessoa.execute({ empresaId: session.empresaId, id });
  }
}
