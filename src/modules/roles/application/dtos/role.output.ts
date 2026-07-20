import { Cargo } from "../../domain/entities/cargo.entity";
import { CargoModulos } from "../../domain/services/permissions";

/** Output de aplicação: cargo com a contagem de membros que o usam. */
export interface RoleOutput {
  id: string;
  chave: string | null;
  nome: string;
  modulos: CargoModulos;
  sistema: boolean;
  ativo: boolean;
  removivel: boolean;
  membros: number;
}

export function toRoleOutput(cargo: Cargo, membros: number): RoleOutput {
  return {
    id: cargo.id,
    chave: cargo.chave ?? null,
    nome: cargo.nome,
    modulos: cargo.modulos,
    sistema: cargo.sistema,
    ativo: cargo.ativo,
    removivel: cargo.removivel,
    membros,
  };
}
