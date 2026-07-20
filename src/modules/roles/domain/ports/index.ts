// ============================================================================
// Ports (contratos) do módulo roles — implementados na infraestrutura.
// ============================================================================
import { Cargo } from "../entities/cargo.entity";

export interface CargoComContagem {
  cargo: Cargo;
  membros: number;
}

export interface CargoRepositoryPort {
  listByEmpresa(empresaId: string): Promise<CargoComContagem[]>;
  findById(empresaId: string, id: string): Promise<Cargo | null>;
  findByChave(empresaId: string, chave: string): Promise<Cargo | null>;
  countMembros(empresaId: string, cargoId: string): Promise<number>;
  create(cargo: Cargo): Promise<void>;
  update(cargo: Cargo): Promise<void>;
  /**
   * Exclui o cargo realocando os membros que o usavam para `cargoDestinoId`
   * — em UMA transação (nenhum membro pode ficar sem cargo).
   */
  deleteReassigningMembers(
    empresaId: string,
    cargoId: string,
    cargoDestinoId: string,
  ): Promise<void>;
}
export const CARGO_REPOSITORY = Symbol("CARGO_REPOSITORY");
