import { UseCase } from "../../../../shared/domain/use-case";
import { OrganizacaoNaoEncontradaError } from "../../domain/errors/organizations.errors";
import type { OrganizacaoRepositoryPort } from "../../domain/ports";
import { OrganizationOutput, toOrganizationOutput } from "../dtos/organization.output";

export interface GetOrganizationInput {
  empresaId: string;
  id: string;
}

export class GetOrganizationUseCase implements UseCase<GetOrganizationInput, OrganizationOutput> {
  constructor(private readonly organizacoes: OrganizacaoRepositoryPort) {}

  async execute(input: GetOrganizationInput): Promise<OrganizationOutput> {
    const row = await this.organizacoes.findById(input.empresaId, input.id);
    if (!row) throw new OrganizacaoNaoEncontradaError();
    return toOrganizationOutput(row.organizacao, row.clientes);
  }
}
