import { UseCase } from "../../../../shared/domain/use-case";
import type { CargoRepositoryPort } from "../../domain/ports";
import { RoleOutput, toRoleOutput } from "../dtos/role.output";

export interface ListRolesInput {
  empresaId: string;
}

export class ListRolesUseCase implements UseCase<ListRolesInput, RoleOutput[]> {
  constructor(private readonly cargos: CargoRepositoryPort) {}

  async execute(input: ListRolesInput): Promise<RoleOutput[]> {
    const rows = await this.cargos.listByEmpresa(input.empresaId);
    return rows.map(({ cargo, membros }) => toRoleOutput(cargo, membros));
  }
}
