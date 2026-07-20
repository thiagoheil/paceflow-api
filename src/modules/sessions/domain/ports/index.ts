// ============================================================================
// Ports (contratos) do módulo sessions — implementados na infraestrutura.
// Tokens de DI em Symbol para inverter a dependência no módulo Nest.
// ============================================================================
import { Sessao, TimesheetStatus } from "../entities/sessao.entity";
import { Liberacao, MembroContrato } from "../services/limites";

// ----------------------------- Sessões --------------------------------------

export interface ListSessoesFiltros {
  /** YYYY-MM-DD inclusive, sobre o campo `data` */
  from?: string;
  to?: string;
  clienteId?: string;
  projetoId?: string;
  cardId?: string;
  status?: TimesheetStatus;
  /** undefined = todos os membros; [] = nenhum (lista vazia) */
  responsavelIds?: string[];
}

export interface PaginaSessoes {
  items: Sessao[];
  nextCursor: string | null;
}

export interface SessaoRepositoryPort {
  findById(empresaId: string, id: string): Promise<Sessao | null>;
  /** Lista por data desc com paginação por cursor (id da última linha). */
  list(
    empresaId: string,
    filtros: ListSessoesFiltros,
    pagina: { cursor?: string; limit: number },
  ): Promise<PaginaSessoes>;
  /** Sessões de um responsável com `data` em [from, to] (inclusive). */
  listByResponsavelEntre(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
  ): Promise<Sessao[]>;
  create(sessao: Sessao): Promise<void>;
  update(sessao: Sessao): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
  /**
   * Aplica `status` a TODAS as sessões do membro com `data` em [from, to]
   * (inclusive) numa única operação atômica.
   */
  setStatusPeriodo(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
    status: TimesheetStatus,
  ): Promise<void>;
}
export const SESSAO_REPOSITORY = Symbol("SESSAO_REPOSITORY");

// ----------------------------- Apoio (leitura) -------------------------------

/** Contrato do membro — recorte mínimo para as regras de limite. */
export interface MembroContratoLookupPort {
  findById(empresaId: string, memberId: string): Promise<MembroContrato | null>;
}
export const MEMBRO_CONTRATO_LOOKUP = Symbol("MEMBRO_CONTRATO_LOOKUP");

export interface LiberacaoLookupPort {
  /** Liberações do membro na competência (todas; o domínio filtra por projeto). */
  listFor(empresaId: string, membroId: string, competencia: string): Promise<Liberacao[]>;
}
export const LIBERACAO_LOOKUP = Symbol("LIBERACAO_LOOKUP");

export interface EmpresaConfigPort {
  bloquearAoExceder(empresaId: string): Promise<boolean>;
}
export const EMPRESA_CONFIG = Symbol("EMPRESA_CONFIG");

/** Validação de FKs dentro do tenant (cliente/projeto/card). */
export interface CatalogoLookupPort {
  clienteExiste(empresaId: string, clienteId: string): Promise<boolean>;
  findProjeto(
    empresaId: string,
    projetoId: string,
  ): Promise<{ id: string; nome: string; clienteId: string } | null>;
  cardExiste(empresaId: string, cardId: string): Promise<boolean>;
}
export const CATALOGO_LOOKUP = Symbol("CATALOGO_LOOKUP");

// ----------------------------- Autorização ----------------------------------

/** Escopo de dados de pessoas por módulo (adapter delega ao ScopeService). */
export interface MemberScopePort {
  visibleMemberIds(
    empresaId: string,
    memberId: string,
    moduleKey: string,
  ): Promise<"todos" | string[]>;
}
export const MEMBER_SCOPE = Symbol("MEMBER_SCOPE");

export interface RequesterPermissions {
  /** Cargo com chave "admin" tem acesso total */
  isAdmin: boolean;
  permissions: string[];
}

export function temPermissao(rp: RequesterPermissions, permissao: string): boolean {
  return rp.isAdmin || rp.permissions.includes(permissao);
}

/** Resolve as permissões efetivas do cargo do solicitante. */
export interface RequesterPermissionsPort {
  resolve(empresaId: string, memberId: string): Promise<RequesterPermissions>;
}
export const REQUESTER_PERMISSIONS = Symbol("REQUESTER_PERMISSIONS");
