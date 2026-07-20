import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  CreateBoardUseCase,
  ListBoardsUseCase,
} from "../../../application/use-cases/boards-overview.use-cases";
import { CreateBoardDto, ListBoardsQueryDto } from "../dtos/boards.dtos";

/**
 * Overview de boards: a tela "Boards" lista os boards que o usuário participa
 * (scope=mine); dentro do cliente, lista os "boards desse cliente".
 */
@Controller()
@UseGuards(JwtAuthGuard, PermissionGuard)
export class BoardsController {
  constructor(
    private readonly listBoards: ListBoardsUseCase,
    private readonly createBoard: CreateBoardUseCase,
  ) {}

  @Get("boards")
  @RequirePermission("board.ver")
  list(@CurrentSession() session: SessionTokenPayload, @Query() query: ListBoardsQueryDto) {
    return this.listBoards.execute({
      empresaId: session.empresaId,
      clienteId: query.clienteId,
      participanteId: query.scope === "mine" ? session.memberId : undefined,
    });
  }

  @Get("clients/:clienteId/boards")
  @RequirePermission("clientes.ver")
  listByClient(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
  ) {
    return this.listBoards.execute({ empresaId: session.empresaId, clienteId });
  }

  @Post("boards")
  @RequirePermission("board.criar")
  create(@CurrentSession() session: SessionTokenPayload, @Body() dto: CreateBoardDto) {
    return this.createBoard.execute({
      empresaId: session.empresaId,
      clienteId: dto.clienteId,
      nome: dto.nome,
      projetoId: dto.projetoId,
    });
  }
}
