// ============================================================================
// Ports do módulo members — implementados na infraestrutura.
// E-mail, hash de senha e token de sessão são reusados dos ports do auth
// (MAILER, PASSWORD_HASHER, TOKEN_SERVICE) — contratos puros, sem duplicação.
// ============================================================================
import { Convite } from "../entities/convite.entity";
import { Member } from "../entities/member.entity";
import { Time } from "../entities/time.entity";

// ----------------------------- Membros --------------------------------------

/** Projeção de leitura: entidade + nomes resolvidos para exibição. */
export interface MemberComNomes {
  member: Member;
  cargoNome: string;
  timeNome?: string;
}

export interface MembersRepositoryPort {
  list(empresaId: string): Promise<MemberComNomes[]>;
  findById(empresaId: string, id: string): Promise<Member | null>;
  findByIdComNomes(empresaId: string, id: string): Promise<MemberComNomes | null>;
  findByEmail(empresaId: string, email: string): Promise<Member | null>;
  /** Seats ocupados: membros com ativo=true (convidados pendentes contam). */
  countAtivos(empresaId: string): Promise<number>;
  update(member: Member): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const MEMBERS_REPOSITORY = Symbol("MEMBERS_REPOSITORY");

// ----------------------------- Convites -------------------------------------

export interface ConviteRepositoryPort {
  findByToken(token: string): Promise<Convite | null>;
  findByMemberId(empresaId: string, memberId: string): Promise<Convite | null>;
  /** Membro convidado + convite nascem juntos, em UMA transação. */
  createWithMember(member: Member, convite: Convite): Promise<void>;
  update(convite: Convite): Promise<void>;
  /** Aceite: ativa o membro (userId/status) e marca o convite, em UMA transação. */
  aceitar(member: Member, convite: Convite): Promise<void>;
}
export const CONVITE_REPOSITORY = Symbol("CONVITE_REPOSITORY");

// ----------------------------- Times -----------------------------------------

export interface TimeComContagem {
  time: Time;
  membros: number;
}

export interface TimesRepositoryPort {
  list(empresaId: string): Promise<TimeComContagem[]>;
  findById(empresaId: string, id: string): Promise<Time | null>;
  create(time: Time): Promise<void>;
  update(time: Time): Promise<void>;
  /** Excluir time: desvincula os membros (timeId=null) e apaga, em UMA transação. */
  deleteComDesvinculo(empresaId: string, id: string): Promise<void>;
}
export const TIMES_REPOSITORY = Symbol("TIMES_REPOSITORY");

// ------------------------ Capacidade versionada ------------------------------

export interface LimiteCapacidade {
  id: string;
  memberId: string;
  semanaInicio: string; // YYYY-MM-DD (segunda-feira)
  horas: number;
  definidoPor: string;
  definidoEm: Date;
  observacao?: string;
}

export interface LimiteCapacidadeRepositoryPort {
  listByMember(empresaId: string, memberId: string): Promise<LimiteCapacidade[]>;
  /** Um limite por (memberId, semanaInicio): upsert. */
  upsert(params: {
    empresaId: string;
    memberId: string;
    semanaInicio: string;
    horas: number;
    definidoPor: string;
  }): Promise<LimiteCapacidade>;
}
export const LIMITE_CAPACIDADE_REPOSITORY = Symbol("LIMITE_CAPACIDADE_REPOSITORY");

// ------------------------ Liberações de horas --------------------------------

export interface LiberacaoHoras {
  id: string;
  membroId: string;
  projetoId: string;
  competencia: string; // YYYY-MM
  horas: number;
  definidoPor: string;
  definidoEm: Date;
  observacao?: string;
}

export interface LiberacaoHorasRepositoryPort {
  listByMember(
    empresaId: string,
    membroId: string,
    competencia?: string,
  ): Promise<LiberacaoHoras[]>;
  create(params: {
    empresaId: string;
    membroId: string;
    projetoId: string;
    competencia: string;
    horas: number;
    definidoPor: string;
    observacao?: string;
  }): Promise<LiberacaoHoras>;
  delete(empresaId: string, membroId: string, id: string): Promise<boolean>;
  existeProjeto(empresaId: string, projetoId: string): Promise<boolean>;
}
export const LIBERACAO_HORAS_REPOSITORY = Symbol("LIBERACAO_HORAS_REPOSITORY");

// ------------------------ Contexto da empresa --------------------------------

export interface EmpresaInfo {
  id: string;
  nome: string;
  ownerId?: string;
  /** Teto de usuários do plano; null = ilimitado. */
  maxUsuarios: number | null;
}

export interface EmpresaInfoPort {
  getInfo(empresaId: string): Promise<EmpresaInfo | null>;
}
export const EMPRESA_INFO = Symbol("EMPRESA_INFO");

// ------------------------ Permissões do solicitante --------------------------

/**
 * Resolve se o membro da sessão tem uma permissão granular (ex.: "equipe.verCusto").
 * Mantém a decisão no servidor sem acoplar o use case ao HTTP nem ao Prisma.
 */
export interface RequesterPermissionsPort {
  has(empresaId: string, memberId: string, permission: string): Promise<boolean>;
}
export const REQUESTER_PERMISSIONS = Symbol("REQUESTER_PERMISSIONS");
