// ============================================================================
// Port de OVERVIEW de boards — listagem (com filtro de participação do
// membro) e criação. O CRUD interno do kanban usa os ports de index.ts.
// ============================================================================
import { Board, BoardRaia } from "../entities/board.entity";
import { BoardSummary } from "../read-models";

export interface BoardsOverviewFiltros {
  clienteId?: string;
  /**
   * Quando informado, restringe aos boards em que o membro participa:
   * responsável por card, alocado no projeto do board ou com sessão em card.
   */
  participanteId?: string;
}

export interface BoardsOverviewPort {
  list(empresaId: string, filtros: BoardsOverviewFiltros): Promise<BoardSummary[]>;
  /** Cria o board + raias-semente numa transação e devolve o resumo. */
  createWithRaias(board: Board, raias: BoardRaia[]): Promise<BoardSummary>;
}
export const BOARDS_OVERVIEW = Symbol("BOARDS_OVERVIEW");
