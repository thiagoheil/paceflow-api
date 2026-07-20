import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Cargo } from "../../domain/entities/cargo.entity";
import { parseCargoModulos } from "../../domain/services/cargo-modulos";
import type { CargoRepositoryPort } from "../../domain/ports";
import { RoleOutput, toRoleOutput } from "../dtos/role.output";

export interface CreateRoleInput {
  empresaId: string;
  nome: string;
  /** JSON bruto do cliente — o domínio valida o shape. */
  modulos: unknown;
}

/** Cria um cargo custom (sistema=false, ativo=true, removivel=true, chave=null). */
export class CreateRoleUseCase implements UseCase<CreateRoleInput, RoleOutput> {
  constructor(private readonly cargos: CargoRepositoryPort) {}

  async execute(input: CreateRoleInput): Promise<RoleOutput> {
    const modulos = parseCargoModulos(input.modulos);
    const cargo = Cargo.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
      nome: input.nome,
      modulos,
    });
    await this.cargos.create(cargo);
    return toRoleOutput(cargo, 0);
  }
}
