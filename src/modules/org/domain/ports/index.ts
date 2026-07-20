// ============================================================================
// Ports do módulo org — organograma dinâmico (unidades organizacionais),
// responsáveis (1..N por unidade/time) e multi-equipe do profissional.
// ============================================================================

export type ModalidadeTrabalho = "presencial" | "remoto" | "hibrido";

export interface MemberRef {
  id: string;
  nome: string;
}

export interface TimeRef {
  id: string;
  nome: string;
  cor: string;
}

export interface UnidadeOrganizacional {
  id: string;
  empresaId: string;
  parentId?: string;
  nome: string;
  /** Rótulo livre do nível: "diretoria", "gerencia", "supervisao", ... */
  tipo?: string;
  ordem: number;
  timeId?: string;
  responsaveis: MemberRef[];
  criadoEm: Date;
}

export interface UnidadeRepositoryPort {
  listByEmpresa(empresaId: string): Promise<UnidadeOrganizacional[]>;
  findById(empresaId: string, id: string): Promise<UnidadeOrganizacional | null>;
  countFilhos(empresaId: string, id: string): Promise<number>;
  create(unidade: UnidadeOrganizacional): Promise<void>;
  update(unidade: UnidadeOrganizacional): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
  /** Substitui o conjunto de responsáveis da unidade — transação. */
  setResponsaveis(empresaId: string, unidadeId: string, memberIds: string[]): Promise<void>;
}
export const UNIDADE_REPOSITORY = Symbol("UNIDADE_REPOSITORY");

export interface EquipesDoMembro {
  principal?: TimeRef;
  adicionais: TimeRef[];
}

export interface MemberTeamsPort {
  getEquipes(empresaId: string, memberId: string): Promise<EquipesDoMembro>;
  /**
   * Define a equipe principal (Member.timeId) e as adicionais (member_times)
   * numa ÚNICA transação.
   */
  setEquipes(
    empresaId: string,
    memberId: string,
    principalTimeId: string | null,
    adicionaisTimeIds: string[],
  ): Promise<void>;
  getTimeResponsaveis(empresaId: string, timeId: string): Promise<MemberRef[]>;
  /** Substitui os responsáveis do time (liderId legado = primeiro da lista). */
  setTimeResponsaveis(empresaId: string, timeId: string, memberIds: string[]): Promise<void>;
  setModalidade(
    empresaId: string,
    memberId: string,
    modalidade: ModalidadeTrabalho | null,
  ): Promise<void>;
}
export const MEMBER_TEAMS = Symbol("MEMBER_TEAMS");

/** Validação de FKs dentro do tenant. */
export interface OrgLookupPort {
  timeExiste(empresaId: string, timeId: string): Promise<boolean>;
  membrosExistem(empresaId: string, memberIds: string[]): Promise<boolean>;
  membroExiste(empresaId: string, memberId: string): Promise<boolean>;
}
export const ORG_LOOKUP = Symbol("ORG_LOOKUP");
