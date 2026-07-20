// ============================================================================
// Ports (contratos) do módulo finance — implementados na infraestrutura.
// Tokens de DI em Symbol para inverter a dependência no módulo Nest.
// ============================================================================
import { Expense } from "../entities/expense.entity";
import type {
  ClienteFin,
  DespesaFin,
  MembroFin,
  ProjetoFin,
  SessaoFin,
} from "../services/financas";

// ----------------------------- Repositório ---------------------------------

export interface ExpenseRepositoryPort {
  /** Despesas da empresa na competência (YYYY-MM), mais recentes primeiro. */
  listByMonth(empresaId: string, month: string): Promise<Expense[]>;
  findById(empresaId: string, id: string): Promise<Expense | null>;
  create(expense: Expense): Promise<void>;
  update(expense: Expense): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
}
export const EXPENSE_REPOSITORY = Symbol("EXPENSE_REPOSITORY");

// ----------------------- Leitura para rentabilidade ------------------------

/** Projeções de leitura (formatos puros de `services/financas`). */
export interface FinanceQueryPort {
  listClientes(empresaId: string): Promise<ClienteFin[]>;
  listProjetos(empresaId: string): Promise<ProjetoFin[]>;
  listMembros(empresaId: string): Promise<MembroFin[]>;
  /** TODAS as sessões da empresa na competência (denominador do rateio fixo). */
  listSessoesDoMes(empresaId: string, month: string): Promise<SessaoFin[]>;
  listDespesasDoMes(empresaId: string, month: string): Promise<DespesaFin[]>;
  clienteExists(empresaId: string, clienteId: string): Promise<boolean>;
}
export const FINANCE_QUERY = Symbol("FINANCE_QUERY");

// -------------------------- Permissões do solicitante -----------------------

/**
 * Permissões efetivas do membro da sessão (cargo.modulos → flattenPermissions).
 * Usado pela regra "equipe.verCusto": sem ela (e não sendo admin), custo e
 * margem saem zerados da rentabilidade.
 */
export interface RequesterPermissionsPort {
  resolve(
    empresaId: string,
    memberId: string,
  ): Promise<{ isAdmin: boolean; permissions: string[] }>;
}
export const REQUESTER_PERMISSIONS = Symbol("REQUESTER_PERMISSIONS");
