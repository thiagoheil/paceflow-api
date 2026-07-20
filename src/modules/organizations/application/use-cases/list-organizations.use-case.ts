import { UseCase } from "../../../../shared/domain/use-case";
import type { OrganizacaoRepositoryPort } from "../../domain/ports";
import { OrganizationOutput, toOrganizationOutput } from "../dtos/organization.output";

export interface ListOrganizationsInput {
  empresaId: string;
}

export class ListOrganizationsUseCase
  implements UseCase<ListOrganizationsInput, OrganizationOutput[]>
{
  constructor(private readonly organizacoes: OrganizacaoRepositoryPort) {}

  async execute(input: ListOrganizationsInput): Promise<OrganizationOutput[]> {
    const rows = await this.organizacoes.listByEmpresa(input.empresaId);
    return rows.map(({ organizacao, clientes }) => toOrganizationOutput(organizacao, clientes));
  }
}
