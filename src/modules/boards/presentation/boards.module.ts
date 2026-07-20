import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  CLIENTE_LOOKUP,
  PROJETO_LOOKUP,
  type ClienteLookupPort,
  type ProjetoLookupPort,
} from "../domain/ports";
import { BOARDS_OVERVIEW, type BoardsOverviewPort } from "../domain/ports/overview";
import {
  CreateBoardUseCase,
  ListBoardsUseCase,
} from "../application/use-cases/boards-overview.use-cases";
import {
  BoardsOverviewPrismaRepository,
  ClientePrismaLookup,
  ProjetoPrismaLookup,
} from "../infrastructure/persistence/prisma/boards-overview.prisma.repository";
import { BoardsController } from "./http/controllers/boards.controller";

/**
 * Overview de boards (listagem/criação). O CRUD interno do kanban
 * (raias/cards/comentários) será composto aqui quando a fase 2 entrar.
 */
@Module({
  imports: [AuthModule],
  controllers: [BoardsController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: BOARDS_OVERVIEW, useClass: BoardsOverviewPrismaRepository },
    { provide: CLIENTE_LOOKUP, useClass: ClientePrismaLookup },
    { provide: PROJETO_LOOKUP, useClass: ProjetoPrismaLookup },
    // Use cases
    {
      provide: ListBoardsUseCase,
      inject: [BOARDS_OVERVIEW],
      useFactory: (boards: BoardsOverviewPort) => new ListBoardsUseCase(boards),
    },
    {
      provide: CreateBoardUseCase,
      inject: [BOARDS_OVERVIEW, CLIENTE_LOOKUP, PROJETO_LOOKUP],
      useFactory: (
        boards: BoardsOverviewPort,
        clientes: ClienteLookupPort,
        projetos: ProjetoLookupPort,
      ) => new CreateBoardUseCase(boards, clientes, projetos),
    },
  ],
})
export class BoardsModule {}
