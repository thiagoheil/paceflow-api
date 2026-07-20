import { UseCase } from "../../../../shared/domain/use-case";
import { CargoNaoEncontradoError } from "../../domain/errors/roles.errors";
import { parseCargoModulos } from "../../domain/services/cargo-modulos";
import type { CargoRepositoryPort } from "../../domain/ports";
import { RoleOutput, toRoleOutput } from "../dtos/role.output";

export interface UpdateRoleInput {
  empresaId: string;
  id: string;
  nome?: string;
  /** JSON bruto do cliente — o domínio valida o shape. */
  modulos?: unknown;
  ativo?: boolean;
}

/**
 * Atualiza nome/módulos/ativo. As invariantes dos cargos de sistema
 * (admin imutável; admin/profissional não desativáveis) vivem na entidade.
 */
export class UpdateRoleUseCase implements UseCase<UpdateRoleInput, RoleOutput> {
  constructor(private readonly cargos: CargoRepositoryPort) {}

  async execute(input: UpdateRoleInput): Promise<RoleOutput> {
    const cargo = await this.cargos.findById(input.empresaId, input.id);
    if (!cargo) throw new CargoNaoEncontradoError();

    cargo.atualizar({
      nome: input.nome,
      modulos: input.modulos !== undefined ? parseCargoModulos(input.modulos) : undefined,
      ativo: input.ativo,
    });
    await this.cargos.update(cargo);

    const membros = await this.cargos.countMembros(input.empresaId, cargo.id);
    return toRoleOutput(cargo, membros);
  }
}
