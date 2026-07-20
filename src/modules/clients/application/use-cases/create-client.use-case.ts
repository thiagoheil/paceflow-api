import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Cliente, ClienteTipo } from "../../domain/entities/cliente.entity";
import { OrganizacaoNaoEncontradaError } from "../../domain/errors/clients.errors";
import { HorarioPadrao } from "../../domain/services/horarios";
import type { ClienteRepositoryPort, OrganizacaoLookupPort } from "../../domain/ports";
import { ClienteOutput, toClienteOutput } from "../dtos/client.outputs";

export interface CreateClientInput {
  empresaId: string;
  nome: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  cnpj?: string;
  cor?: string;
  tipo?: ClienteTipo;
  metaMensal?: number;
  valorHora?: number;
  prazo?: Date;
  observacoes?: string;
  organizacaoId?: string;
  horariosPadrao?: HorarioPadrao[];
  agora?: Date;
}

export class CreateClientUseCase implements UseCase<CreateClientInput, ClienteOutput> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly organizacoes: OrganizacaoLookupPort,
  ) {}

  async execute(input: CreateClientInput): Promise<ClienteOutput> {
    if (input.organizacaoId) {
      const ok = await this.organizacoes.exists(input.empresaId, input.organizacaoId);
      if (!ok) throw new OrganizacaoNaoEncontradaError();
    }

    const cliente = Cliente.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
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
      agora: input.agora ?? new Date(),
    });
    await this.clientes.create(cliente);
    return toClienteOutput(cliente);
  }
}
