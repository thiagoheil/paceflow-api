// ============================================================================
// Ports (contratos) do módulo people — Cadastro de Pessoas, campos dinâmicos
// e Recursos. Implementados na infraestrutura (Prisma).
// ============================================================================

export type CampoTipo = "texto" | "numero" | "data" | "selecao" | "booleano";

/** Valores dos campos dinâmicos: { [chave da definição]: valor } */
export type CamposPersonalizadosValores = Record<string, unknown>;

export interface Pessoa {
  id: string;
  empresaId: string;
  nome: string;
  email?: string;
  telefone?: string;
  documento?: string;
  avatarUrl?: string;
  observacoes?: string;
  camposPersonalizados: CamposPersonalizadosValores;
  ativo: boolean;
  criadoEm: Date;
}

export interface CampoPersonalizado {
  id: string;
  empresaId: string;
  entidade: string; // por ora só "pessoa"
  chave: string;
  rotulo: string;
  tipo: CampoTipo;
  obrigatorio: boolean;
  opcoes: string[];
  ordem: number;
  ativo: boolean;
  criadoEm: Date;
}

export interface Recurso {
  id: string;
  empresaId: string;
  pessoaId: string;
  nome: string;
  tipo?: string;
  custoHora?: number;
  ativo: boolean;
  criadoEm: Date;
}

/** Projeção de leitura: recurso + nome da pessoa vinculada. */
export interface RecursoComPessoa extends Recurso {
  pessoaNome: string;
}

/** Vínculos da pessoa (bloqueiam exclusão). */
export interface PessoaVinculos {
  membros: number;
  recursos: number;
}

export interface PessoaRepositoryPort {
  list(empresaId: string, filtros: { busca?: string; ativo?: boolean }): Promise<Pessoa[]>;
  findById(empresaId: string, id: string): Promise<Pessoa | null>;
  create(pessoa: Pessoa): Promise<void>;
  update(pessoa: Pessoa): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
  countVinculos(empresaId: string, id: string): Promise<PessoaVinculos>;
}
export const PESSOA_REPOSITORY = Symbol("PESSOA_REPOSITORY");

export interface CampoPersonalizadoRepositoryPort {
  list(empresaId: string, entidade: string): Promise<CampoPersonalizado[]>;
  findById(empresaId: string, id: string): Promise<CampoPersonalizado | null>;
  findByChave(empresaId: string, entidade: string, chave: string): Promise<CampoPersonalizado | null>;
  create(campo: CampoPersonalizado): Promise<void>;
  update(campo: CampoPersonalizado): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const CAMPO_PERSONALIZADO_REPOSITORY = Symbol("CAMPO_PERSONALIZADO_REPOSITORY");

export interface RecursoRepositoryPort {
  list(empresaId: string, filtros: { pessoaId?: string; ativo?: boolean }): Promise<RecursoComPessoa[]>;
  findById(empresaId: string, id: string): Promise<Recurso | null>;
  create(recurso: Recurso): Promise<void>;
  update(recurso: Recurso): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const RECURSO_REPOSITORY = Symbol("RECURSO_REPOSITORY");
