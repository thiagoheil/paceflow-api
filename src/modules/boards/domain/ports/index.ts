// ============================================================================
// Ports (contratos) do módulo boards — implementados na infraestrutura.
// Tokens de DI em Symbol para inverter a dependência no módulo Nest.
// ============================================================================
import { Board, BoardLabel, BoardRaia, Milestone, MilestoneStatus } from "../entities/board.entity";
import { Card, ChecklistItemInput, NewActivity } from "../entities/card.entity";
import { CardTemplate } from "../entities/card-template.entity";
import { BoardDetail, BoardSummary, CardDetail } from "../read-models";

// ------------------------------- Boards ------------------------------------

export interface BoardRepositoryPort {
  list(empresaId: string, clienteId?: string): Promise<BoardSummary[]>;
  findById(empresaId: string, boardId: string): Promise<Board | null>;
  getDetail(empresaId: string, boardId: string): Promise<BoardDetail | null>;
  /** Cria o board + raias-semente numa transação. */
  createWithRaias(board: Board, raias: BoardRaia[]): Promise<void>;
  update(
    empresaId: string,
    boardId: string,
    changes: { nome?: string; clienteId?: string; projetoId?: string | null },
  ): Promise<void>;
  /** Desvincula as sessões dos cards do board (cardId=null) e exclui — transação. */
  deleteUnlinkingSessions(empresaId: string, boardId: string): Promise<void>;
}
export const BOARD_REPOSITORY = Symbol("BOARD_REPOSITORY");

// -------------------------------- Raias ------------------------------------

export interface LaneRepositoryPort {
  findById(boardId: string, laneId: string): Promise<BoardRaia | null>;
  maxOrdem(boardId: string): Promise<number | null>;
  create(raia: BoardRaia): Promise<void>;
  update(laneId: string, changes: { nome?: string; cor?: string }): Promise<void>;
  /** Exclui a raia E os cards dela, desvinculando sessões antes — transação. */
  deleteWithCards(laneId: string): Promise<void>;
}
export const LANE_REPOSITORY = Symbol("LANE_REPOSITORY");

// -------------------------------- Labels -----------------------------------

export interface LabelRepositoryPort {
  findById(boardId: string, labelId: string): Promise<BoardLabel | null>;
  listByBoard(boardId: string): Promise<BoardLabel[]>;
  create(label: BoardLabel): Promise<void>;
  update(labelId: string, changes: { nome?: string; cor?: string }): Promise<void>;
  delete(labelId: string): Promise<void>;
}
export const LABEL_REPOSITORY = Symbol("LABEL_REPOSITORY");

// ------------------------------ Milestones ---------------------------------

export interface MilestoneRepositoryPort {
  findById(boardId: string, milestoneId: string): Promise<Milestone | null>;
  create(milestone: Milestone): Promise<void>;
  update(
    milestoneId: string,
    changes: {
      nome?: string;
      cor?: string;
      descricao?: string | null;
      dataInicio?: Date | null;
      dataEntrega?: Date | null;
      status?: MilestoneStatus;
    },
  ): Promise<void>;
  /** Desvincula os cards (milestoneId=null) e exclui — transação. */
  deleteUnlinkingCards(milestoneId: string): Promise<void>;
}
export const MILESTONE_REPOSITORY = Symbol("MILESTONE_REPOSITORY");

// -------------------------------- Cards ------------------------------------

export interface CardChanges {
  raiaId?: string;
  titulo?: string;
  descricao?: string | null;
  ordem?: number;
  horasEstimadas?: number | null;
  dataInicio?: Date | null;
  dataEntrega?: Date | null;
  projetoId?: string | null;
  milestoneId?: string | null;
  responsavelId?: string | null;
  labelIds?: string[];
}

export interface CardRepositoryPort {
  /** Sempre escopado por empresa (via board do card). */
  findById(empresaId: string, cardId: string): Promise<Card | null>;
  getDetail(empresaId: string, cardId: string): Promise<CardDetail | null>;
  maxOrdem(raiaId: string): Promise<number | null>;
  /** Ids dos cards da raia na ordem atual (para o plano de movimentação). */
  idsByRaia(raiaId: string): Promise<string[]>;
  /** Cria o card (+ labels) e a atividade de criação numa transação. */
  create(card: Card, activity: NewActivity): Promise<void>;
  /**
   * Aplica mudanças + labels + atividades numa transação; quando
   * `propagarProjetoParaSessoes`, replica o novo projetoId nas sessões do card.
   */
  update(params: {
    cardId: string;
    changes: CardChanges;
    activities: NewActivity[];
    propagarProjetoParaSessoes: boolean;
  }): Promise<void>;
  /**
   * Move o card e REINDEXA (ordem = índice) todas as raias do plano,
   * gravando a atividade (se houver) na MESMA transação.
   */
  applyMove(params: {
    cardId: string;
    raiaDestinoId: string;
    ordemPorRaia: Record<string, string[]>;
    activity: NewActivity | null;
  }): Promise<void>;
  /** Desvincula sessões (cardId=null) e exclui o card — transação. */
  deleteUnlinkingSessions(cardId: string): Promise<void>;
  /** Substitui a checklist inteira — transação. */
  replaceChecklist(cardId: string, items: ChecklistItemInput[]): Promise<void>;
}
export const CARD_REPOSITORY = Symbol("CARD_REPOSITORY");

// ------------------------ Comentários e anexos ------------------------------

export interface CardComment {
  id: string;
  cardId: string;
  autorId: string;
  texto: string;
  criadoEm: Date;
}

export interface CommentRepositoryPort {
  findById(cardId: string, commentId: string): Promise<CardComment | null>;
  create(comment: CardComment): Promise<void>;
  delete(commentId: string): Promise<void>;
}
export const COMMENT_REPOSITORY = Symbol("COMMENT_REPOSITORY");

export interface CardAttachment {
  id: string;
  cardId: string;
  nome: string;
  url: string;
  criadoEm: Date;
}

export interface AttachmentRepositoryPort {
  findById(cardId: string, attachmentId: string): Promise<CardAttachment | null>;
  create(attachment: CardAttachment): Promise<void>;
  delete(attachmentId: string): Promise<void>;
}
export const ATTACHMENT_REPOSITORY = Symbol("ATTACHMENT_REPOSITORY");

// ------------------------------ Templates ----------------------------------

export interface CardTemplateRepositoryPort {
  listByCliente(empresaId: string, clienteId: string): Promise<CardTemplate[]>;
  findById(empresaId: string, templateId: string): Promise<CardTemplate | null>;
  create(template: CardTemplate): Promise<void>;
  update(
    templateId: string,
    changes: {
      nome?: string;
      icone?: string | null;
      tituloBase?: string | null;
      descricaoBase?: string | null;
      raiaId?: string | null;
      projetoId?: string | null;
      horasEstimadas?: number | null;
      labelIds?: string[];
    },
  ): Promise<void>;
  delete(templateId: string): Promise<void>;
}
export const CARD_TEMPLATE_REPOSITORY = Symbol("CARD_TEMPLATE_REPOSITORY");

// ------------------------------ Lookups ------------------------------------

/** Nomes de membros da empresa (validação de responsável/menções + exibição). */
export interface MemberLookupPort {
  findNames(empresaId: string, memberIds: string[]): Promise<Record<string, string>>;
}
export const MEMBER_LOOKUP = Symbol("MEMBER_LOOKUP");

export interface ProjetoRef {
  id: string;
  nome: string;
  clienteId: string;
}

export interface ProjetoLookupPort {
  findById(empresaId: string, projetoId: string): Promise<ProjetoRef | null>;
}
export const PROJETO_LOOKUP = Symbol("PROJETO_LOOKUP");

export interface ClienteLookupPort {
  exists(empresaId: string, clienteId: string): Promise<boolean>;
}
export const CLIENTE_LOOKUP = Symbol("CLIENTE_LOOKUP");

// ---------------------------- Notificações ---------------------------------

export interface MentionNotification {
  empresaId: string;
  destinatarioId: string;
  titulo: string;
  mensagem: string;
  link: string;
}

export interface NotificationPort {
  createMentions(notifications: MentionNotification[]): Promise<void>;
}
export const NOTIFICATION_PORT = Symbol("NOTIFICATION_PORT");
