// ============================================================================
// Ports do módulo catalogs — Cadastro de Labels (escopo board OU cliente) e
// Cadastro de Templates de card (da empresa, opcionalmente restrito a cliente).
// ============================================================================

export interface Label {
  id: string;
  /** Escopo BOARD: label visível só naquele board */
  boardId?: string;
  /** Escopo CLIENTE: label compartilhada entre os boards do cliente */
  clienteId?: string;
  nome: string;
  cor: string;
}

export interface LabelFiltros {
  boardId?: string;
  clienteId?: string;
}

export interface LabelCatalogRepositoryPort {
  /** Labels da empresa (via board/cliente) conforme filtro de escopo. */
  list(empresaId: string, filtros: LabelFiltros): Promise<Label[]>;
  findById(empresaId: string, id: string): Promise<Label | null>;
  create(empresaId: string, label: Label): Promise<void>;
  update(empresaId: string, label: Label): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const LABEL_CATALOG_REPOSITORY = Symbol("LABEL_CATALOG_REPOSITORY");

export interface CardTemplateItem {
  id: string;
  empresaId: string;
  /** null/undefined = disponível para todos os clientes da empresa */
  clienteId?: string;
  nome: string;
  icone?: string;
  tituloBase?: string;
  descricaoBase?: string;
  raiaId?: string;
  projetoId?: string;
  horasEstimadas?: number;
  labelIds: string[];
  criadoEm: Date;
}

export interface TemplateRepositoryPort {
  /** Sem clienteId: todos. Com clienteId: globais + os daquele cliente. */
  list(empresaId: string, clienteId?: string): Promise<CardTemplateItem[]>;
  findById(empresaId: string, id: string): Promise<CardTemplateItem | null>;
  create(template: CardTemplateItem): Promise<void>;
  update(template: CardTemplateItem): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const TEMPLATE_REPOSITORY = Symbol("TEMPLATE_REPOSITORY");

/** Validação de FKs dentro do tenant. */
export interface CatalogLookupPort {
  boardExiste(empresaId: string, boardId: string): Promise<boolean>;
  clienteExiste(empresaId: string, clienteId: string): Promise<boolean>;
  projetoExiste(empresaId: string, projetoId: string): Promise<boolean>;
}
export const CATALOG_LOOKUP = Symbol("CATALOG_LOOKUP");
