import { UseCase } from "../../../../shared/domain/use-case";
import { OrganizacaoNaoEncontradaError } from "../../domain/errors/organizations.errors";
import type { OrganizacaoRepositoryPort } from "../../domain/ports";

export interface DeleteOrganizationInput {
  empresaId: string;
  id: string;
}

export interface DeleteOrganizationOutput {
  ok: true;
  /** Clientes que ficaram sem organização (organizacaoId=null). */
  clientesDesvinculados: number;
}

/**
 * Exclui a organização; os clientes vinculados são desvinculados
 * (organizacaoId=null) na MESMA transação — ninguém é excluído em cascata.
 */
export class DeleteOrganizationUseCase
  implements UseCase<DeleteOrganizationInput, DeleteOrganizationOutput>
{
  constructor(private readonly organizacoes: OrganizacaoRepositoryPort) {}

  async execute(input: DeleteOrganizationInput): Promise<DeleteOrganizationOutput> {
    const row = await this.organizacoes.findById(input.empresaId, input.id);
    if (!row) throw new OrganizacaoNaoEncontradaError();

    await this.organizacoes.deleteUnlinkingClientes(input.empresaId, input.id);
    return { ok: true, clientesDesvinculados: row.clientes };
  }
}
