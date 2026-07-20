import { UseCase } from "../../../../shared/domain/use-case";
import { ClienteStatus, ClienteTipo } from "../../domain/entities/cliente.entity";
import {
  ClienteNaoEncontradoError,
  OrganizacaoNaoEncontradaError,
} from "../../domain/errors/clients.errors";
import { HorarioPadrao } from "../../domain/services/horarios";
import type { ClienteRepositoryPort, OrganizacaoLookupPort } from "../../domain/ports";
import { ClienteOutput, toClienteOutput } from "../dtos/client.outputs";

export interface UpdateClientInput {
  empresaId: string;
  id: string;
  nome?: string;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  cnpj?: string | null;
  cor?: string;
  tipo?: ClienteTipo;
  status?: ClienteStatus;
  metaMensal?: number;
  valorHora?: number | null;
  prazo?: Date | null;
  observacoes?: string | null;
  organizacaoId?: string | null;
  horariosPadrao?: HorarioPadrao[];
}

export class UpdateClientUseCase implements UseCase<UpdateClientInput, ClienteOutput> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly organizacoes: OrganizacaoLookupPort,
  ) {}

  async execute(input: UpdateClientInput): Promise<ClienteOutput> {
    const cliente = await this.clientes.findById(input.empresaId, input.id);
    if (!cliente) throw new ClienteNaoEncontradoError();

    if (input.organizacaoId) {
      const ok = await this.organizacoes.exists(input.empresaId, input.organizacaoId);
      if (!ok) throw new OrganizacaoNaoEncontradaError();
    }

    // Transição de status é regra da entidade (encerrado é terminal)
    if (input.status !== undefined) cliente.alterarStatus(input.status);

    cliente.atualizar({
      nome: input.nome,
      razaoSocial: input.razaoSocial,
      nomeFantasia: input.nomeFantasia,
      cnpj: input.cnpj,
      cor: input.cor,
      tipo: input.tipo,
      metaMensal: input.metaMensal,
      valorHora: input.valorHora,
      prazo: input.prazo,
      observacoes: input.observacoes,
      organizacaoId: input.organizacaoId,
      horariosPadrao: input.horariosPadrao,
    });

    await this.clientes.update(cliente);
    return toClienteOutput(cliente);
  }
}
