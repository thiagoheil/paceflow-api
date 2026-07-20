import { UseCase } from "../../../../shared/domain/use-case";
import {
  ClienteComSessoesError,
  ClienteNaoEncontradoError,
} from "../../domain/errors/clients.errors";
import type { ClienteRepositoryPort } from "../../domain/ports";

export interface DeleteClientInput {
  empresaId: string;
  id: string;
}

/**
 * Exclusão física só quando NÃO há sessões: o cascade apagaria o histórico de
 * horas (dado financeiro). Com sessões, a resposta orienta a encerrar.
 */
export class DeleteClientUseCase implements UseCase<DeleteClientInput, { ok: true }> {
  constructor(private readonly clientes: ClienteRepositoryPort) {}

  async execute(input: DeleteClientInput): Promise<{ ok: true }> {
    const cliente = await this.clientes.findById(input.empresaId, input.id);
    if (!cliente) throw new ClienteNaoEncontradoError();

    const sessoes = await this.clientes.countSessoes(input.empresaId, input.id);
    if (sessoes > 0) throw new ClienteComSessoesError();

    await this.clientes.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
