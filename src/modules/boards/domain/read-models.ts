// ============================================================================
// Read models do módulo boards — tipos PUROS devolvidos pelos ports de
// leitura (views agregadas que não são o agregado de escrita).
// ============================================================================
import { MilestoneStatus } from "./entities/board.entity";

/** Item de GET /boards — lista resumida. */
export interface BoardSummary {
  id: string;
  nome: string;
  clienteId: string;
  clienteNome: string;
  projetoId: string | null;
  projetoNome: string | null;
  totalCards: number;
  criadoEm: Date;
}

export interface RaiaView {
  id: string;
  nome: string;
  cor: string;
  ordem: number;
}

export interface LabelView {
  id: string;
  nome: string;
  cor: string;
}

export interface MilestoneView {
  id: string;
  nome: string;
  descricao: string | null;
  cor: string;
  dataInicio: Date | null;
  dataEntrega: Date | null;
  status: MilestoneStatus;
  criadoEm: Date;
}

/** Card na visão do board (contagens agregadas, sem coleções pesadas). */
export interface BoardCardView {
  id: string;
  raiaId: string;
  titulo: string;
  descricao: string | null;
  ordem: number;
  horasEstimadas: number | null;
  dataInicio: Date | null;
  dataEntrega: Date | null;
  projetoId: string | null;
  milestoneId: string | null;
  responsavelId: string | null;
  labelIds: string[];
  checklistFeitas: number;
  checklistTotal: number;
  /** Soma de Sessao.duracao vinculada ao card, em horas. */
  horasRegistradas: number;
  criadoEm: Date;
}

/** GET /boards/:id — board completo. */
export interface BoardDetail {
  id: string;
  nome: string;
  clienteId: string;
  clienteNome: string;
  projetoId: string | null;
  projetoNome: string | null;
  criadoEm: Date;
  raias: RaiaView[];
  labels: LabelView[];
  milestones: MilestoneView[];
  cards: BoardCardView[];
}

export interface ChecklistItemView {
  id: string;
  texto: string;
  concluido: boolean;
  ordem: number;
}

export interface CommentView {
  id: string;
  autorId: string;
  autorNome: string;
  texto: string;
  criadoEm: Date;
}

export interface AttachmentView {
  id: string;
  nome: string;
  url: string;
  criadoEm: Date;
}

export interface ActivityView {
  id: string;
  autorId: string;
  autorNome: string;
  acao: string;
  criadoEm: Date;
}

/** GET /cards/:cardId — detalhe completo. */
export interface CardDetail {
  id: string;
  boardId: string;
  raiaId: string;
  titulo: string;
  descricao: string | null;
  ordem: number;
  horasEstimadas: number | null;
  dataInicio: Date | null;
  dataEntrega: Date | null;
  projetoId: string | null;
  milestoneId: string | null;
  responsavelId: string | null;
  labels: LabelView[];
  checklist: ChecklistItemView[];
  comentarios: CommentView[];
  anexos: AttachmentView[];
  /** Trilha ordenada da mais recente para a mais antiga. */
  atividade: ActivityView[];
  horasRegistradas: number;
  criadoEm: Date;
}
