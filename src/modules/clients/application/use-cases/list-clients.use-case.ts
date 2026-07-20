import { UseCase } from "../../../../shared/domain/use-case";
import { ClienteStatus, ClienteTipo } from "../../domain/entities/cliente.entity";
import { competenciaDe } from "../../domain/services/horarios";
import type { ClienteRepositoryPort } from "../../domain/ports";
import {
  ClienteListItemOutput,
  minutosParaHoras,
  toClienteOutput,
} from "../dtos/client.outputs";

export interface ListClientsInput {
  empresaId: string;
  status?: ClienteStatus;
  tipo?: ClienteTipo;
  organizacaoId?: string;
  /** Injetável nos testes; default = agora. */
  agora?: Date;
}

export class ListClientsUseCase implements UseCase<ListClientsInput, ClienteListItemOutput[]> {
  constructor(private readonly clientes: ClienteRepositoryPort) {}

  async execute(input: ListClientsInput): Promise<ClienteListItemOutput[]> {
    const competencia = competenciaDe(input.agora ?? new Date());
    const rows = await this.clientes.findMany(
      input.empresaId,
      { status: input.status, tipo: input.tipo, organizacaoId: input.organizacaoId },
      competencia,
    );
    return rows.map((row) => ({
      ...toClienteOutput(row.cliente),
      horasMes: minutosParaHoras(row.minutosMes),
      projetos: row.projetos,
    }));
  }
}
