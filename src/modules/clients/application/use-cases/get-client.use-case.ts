import { UseCase } from "../../../../shared/domain/use-case";
import { ClienteNaoEncontradoError } from "../../domain/errors/clients.errors";
import type { ClienteRepositoryPort, OrganizacaoLookupPort } from "../../domain/ports";
import { ClienteDetalheOutput, toClienteOutput } from "../dtos/client.outputs";

export interface GetClientInput {
  empresaId: string;
  id: string;
}

export class GetClientUseCase implements UseCase<GetClientInput, ClienteDetalheOutput> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly organizacoes: OrganizacaoLookupPort,
  ) {}

  async execute(input: GetClientInput): Promise<ClienteDetalheOutput> {
    const cliente = await this.clientes.findById(input.empresaId, input.id);
    if (!cliente) throw new ClienteNaoEncontradoError();

    const organizacao = cliente.organizacaoId
      ? ((await this.organizacoes.findResumo(input.empresaId, cliente.organizacaoId)) ?? undefined)
      : undefined;

    return { ...toClienteOutput(cliente), organizacao };
  }
}
