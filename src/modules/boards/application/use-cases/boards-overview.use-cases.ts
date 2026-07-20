import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import { Board, BoardRaia, RAIAS_SEMENTE } from "../../domain/entities/board.entity";
import {
  ClienteNaoEncontradoError,
  ProjetoInvalidoError,
} from "../../domain/errors/board.errors";
import type { ClienteLookupPort, ProjetoLookupPort } from "../../domain/ports";
import type { BoardsOverviewPort } from "../../domain/ports/overview";
import { BoardSummary } from "../../domain/read-models";

/** Listagem de boards: todos do tenant, do cliente ou "meus" (participação). */

export interface ListBoardsInput {
  empresaId: string;
  clienteId?: string;
  /** memberId da sessão quando o filtro é "meus boards" */
  participanteId?: string;
}

export class ListBoardsUseCase implements UseCase<ListBoardsInput, BoardSummary[]> {
  constructor(private readonly boards: BoardsOverviewPort) {}

  execute(input: ListBoardsInput): Promise<BoardSummary[]> {
    return this.boards.list(input.empresaId, {
      clienteId: input.clienteId,
      participanteId: input.participanteId,
    });
  }
}

export interface CreateBoardInput {
  empresaId: string;
  clienteId: string;
  nome: string;
  /** Opcional — boards sem projeto vinculado são válidos */
  projetoId?: string;
}

export class CreateBoardUseCase implements UseCase<CreateBoardInput, BoardSummary> {
  constructor(
    private readonly boards: BoardsOverviewPort,
    private readonly clientes: ClienteLookupPort,
    private readonly projetos: ProjetoLookupPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateBoardInput): Promise<BoardSummary> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome do board é obrigatório.", "NOME_OBRIGATORIO");

    if (!(await this.clientes.exists(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    if (input.projetoId) {
      const projeto = await this.projetos.findById(input.empresaId, input.projetoId);
      // O projeto padrão do board precisa ser do MESMO cliente
      if (!projeto || projeto.clienteId !== input.clienteId) throw new ProjetoInvalidoError();
    }

    const board = new Board(
      randomUUID(),
      input.empresaId,
      input.clienteId,
      input.projetoId ?? null,
      nome,
      this.now(),
    );
    const raias = RAIAS_SEMENTE.map(
      (raia) => new BoardRaia(randomUUID(), board.id, raia.nome, raia.cor, raia.ordem),
    );
    return this.boards.createWithRaias(board, raias);
  }
}
