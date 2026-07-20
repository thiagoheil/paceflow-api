import { UseCase } from "../../../../shared/domain/use-case";
import { ClienteNaoEncontradoError } from "../../domain/errors/clients.errors";
import type { ClienteRepositoryPort } from "../../domain/ports";
import { ClienteOutput, toClienteOutput } from "../dtos/client.outputs";

export interface CloseClientInput {
  empresaId: string;
  id: string;
}

/** Atalho de encerramento (POST /clients/:id/close). */
export class CloseClientUseCase implements UseCase<CloseClientInput, ClienteOutput> {
  constructor(private readonly clientes: ClienteRepositoryPort) {}

  async execute(input: CloseClientInput): Promise<ClienteOutput> {
    const cliente = await this.clientes.findById(input.empresaId, input.id);
    if (!cliente) throw new ClienteNaoEncontradoError();

    cliente.encerrar();
    await this.clientes.update(cliente);
    return toClienteOutput(cliente);
  }
}
