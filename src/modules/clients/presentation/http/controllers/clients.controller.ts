import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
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
import { ListClientsUseCase } from "../../../application/use-cases/list-clients.use-case";
import { GetClientUseCase } from "../../../application/use-cases/get-client.use-case";
import { CreateClientUseCase } from "../../../application/use-cases/create-client.use-case";
import { UpdateClientUseCase } from "../../../application/use-cases/update-client.use-case";
import { CloseClientUseCase } from "../../../application/use-cases/close-client.use-case";
import { DeleteClientUseCase } from "../../../application/use-cases/delete-client.use-case";
import { CreateClientDto, ListClientsQueryDto, UpdateClientDto } from "../dtos/clients.dtos";

/** Controller fino: valida entrada (DTO), delega ao use case, retorna output. */
@Controller("clients")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ClientsController {
  constructor(
    private readonly listClients: ListClientsUseCase,
    private readonly getClient: GetClientUseCase,
    private readonly createClient: CreateClientUseCase,
    private readonly updateClient: UpdateClientUseCase,
    private readonly closeClient: CloseClientUseCase,
    private readonly deleteClient: DeleteClientUseCase,
  ) {}

  @Get()
  @RequirePermission("clientes.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query() query: ListClientsQueryDto) {
    // empresaId SEMPRE da sessão — nunca do payload
    return this.listClients.execute({
      empresaId: session.empresaId,
      status: query.status,
      tipo: query.tipo,
      organizacaoId: query.organizacaoId,
    });
  }

  @Get(":id")
  @RequirePermission("clientes.ver")
  get(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.getClient.execute({ empresaId: session.empresaId, id });
  }

  @Post()
  @RequirePermission("clientes.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateClientDto) {
    return this.createClient.execute({
      empresaId: session.empresaId,
      nome: dto.nome,
      razaoSocial: dto.razaoSocial,
      nomeFantasia: dto.nomeFantasia,
      cnpj: dto.cnpj,
      cor: dto.cor,
      tipo: dto.tipo,
      metaMensal: dto.metaMensal,
      valorHora: dto.valorHora,
      prazo: dto.prazo ? new Date(dto.prazo) : undefined,
      observacoes: dto.observacoes,
      organizacaoId: dto.organizacaoId,
      horariosPadrao: dto.horariosPadrao,
    });
  }

  @Patch(":id")
  @RequirePermission("clientes.editar")
  update(
    @CurrentSession() session: SessionTokenPayload,
    @Param("id") id: string,
    @Body() dto: UpdateClientDto,
  ) {
    return this.updateClient.execute({
      empresaId: session.empresaId,
      id,
      nome: dto.nome,
      razaoSocial: dto.razaoSocial,
      nomeFantasia: dto.nomeFantasia,
      cnpj: dto.cnpj,
      cor: dto.cor,
      tipo: dto.tipo,
      status: dto.status,
      metaMensal: dto.metaMensal,
      valorHora: dto.valorHora,
      prazo: dto.prazo === undefined ? undefined : dto.prazo === null ? null : new Date(dto.prazo),
      observacoes: dto.observacoes,
      organizacaoId: dto.organizacaoId,
      horariosPadrao: dto.horariosPadrao,
    });
  }

  @Post(":id/close")
  @HttpCode(200)
  @RequirePermission("clientes.editar")
  close(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.closeClient.execute({ empresaId: session.empresaId, id });
  }

  @Delete(":id")
  @RequirePermission("clientes.excluir")
  remove(@CurrentSession() session: SessionTokenPayload, @Param("id") id: string) {
    return this.deleteClient.execute({ empresaId: session.empresaId, id });
  }
}
