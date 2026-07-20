import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  ClienteContato,
  ClienteContatoRepositoryPort,
  ClienteEndereco,
  ClienteEnderecoRepositoryPort,
} from "../../../domain/ports";

/** Escopo de tenant SEMPRE via `cliente: { empresaId }` (contato/endereço não têm empresaId). */

@Injectable()
export class ClienteContatoPrismaRepository implements ClienteContatoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByCliente(empresaId: string, clienteId: string): Promise<ClienteContato[]> {
    const rows = await this.prisma.contato.findMany({
      where: { clienteId, cliente: { empresaId } },
      orderBy: { nome: "asc" },
    });
    return rows.map((row) => ({
      id: row.id,
      clienteId: row.clienteId!,
      nome: row.nome,
      cargo: row.cargo ?? undefined,
      email: row.email ?? undefined,
      telefone: row.telefone ?? undefined,
    }));
  }

  async findById(empresaId: string, clienteId: string, id: string): Promise<ClienteContato | null> {
    const row = await this.prisma.contato.findFirst({
      where: { id, clienteId, cliente: { empresaId } },
    });
    if (!row) return null;
    return {
      id: row.id,
      clienteId: row.clienteId!,
      nome: row.nome,
      cargo: row.cargo ?? undefined,
      email: row.email ?? undefined,
      telefone: row.telefone ?? undefined,
    };
  }

  async create(_empresaId: string, contato: ClienteContato): Promise<void> {
    await this.prisma.contato.create({
      data: {
        id: contato.id,
        clienteId: contato.clienteId,
        nome: contato.nome,
        cargo: contato.cargo ?? null,
        email: contato.email ?? null,
        telefone: contato.telefone ?? null,
      },
    });
  }

  async update(empresaId: string, contato: ClienteContato): Promise<void> {
    await this.prisma.contato.updateMany({
      where: { id: contato.id, clienteId: contato.clienteId, cliente: { empresaId } },
      data: {
        nome: contato.nome,
        cargo: contato.cargo ?? null,
        email: contato.email ?? null,
        telefone: contato.telefone ?? null,
      },
    });
  }

  async delete(empresaId: string, clienteId: string, id: string): Promise<void> {
    await this.prisma.contato.deleteMany({
      where: { id, clienteId, cliente: { empresaId } },
    });
  }
}

function enderecoToDomain(row: {
  id: string;
  clienteId: string;
  rotulo: string | null;
  logradouro: string;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  principal: boolean;
}): ClienteEndereco {
  return {
    id: row.id,
    clienteId: row.clienteId,
    rotulo: row.rotulo ?? undefined,
    logradouro: row.logradouro,
    numero: row.numero ?? undefined,
    complemento: row.complemento ?? undefined,
    bairro: row.bairro ?? undefined,
    cidade: row.cidade ?? undefined,
    uf: row.uf ?? undefined,
    cep: row.cep ?? undefined,
    principal: row.principal,
  };
}

function enderecoToData(endereco: ClienteEndereco) {
  return {
    rotulo: endereco.rotulo ?? null,
    logradouro: endereco.logradouro,
    numero: endereco.numero ?? null,
    complemento: endereco.complemento ?? null,
    bairro: endereco.bairro ?? null,
    cidade: endereco.cidade ?? null,
    uf: endereco.uf ?? null,
    cep: endereco.cep ?? null,
    principal: endereco.principal,
  };
}

@Injectable()
export class ClienteEnderecoPrismaRepository implements ClienteEnderecoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByCliente(empresaId: string, clienteId: string): Promise<ClienteEndereco[]> {
    const rows = await this.prisma.clienteEndereco.findMany({
      where: { clienteId, cliente: { empresaId } },
      orderBy: [{ principal: "desc" }, { rotulo: "asc" }],
    });
    return rows.map(enderecoToDomain);
  }

  async findById(empresaId: string, clienteId: string, id: string): Promise<ClienteEndereco | null> {
    const row = await this.prisma.clienteEndereco.findFirst({
      where: { id, clienteId, cliente: { empresaId } },
    });
    return row ? enderecoToDomain(row) : null;
  }

  async create(empresaId: string, endereco: ClienteEndereco): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (endereco.principal) {
        await tx.clienteEndereco.updateMany({
          where: { clienteId: endereco.clienteId, cliente: { empresaId } },
          data: { principal: false },
        });
      }
      await tx.clienteEndereco.create({
        data: { id: endereco.id, clienteId: endereco.clienteId, ...enderecoToData(endereco) },
      });
    });
  }

  async update(empresaId: string, endereco: ClienteEndereco): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      if (endereco.principal) {
        await tx.clienteEndereco.updateMany({
          where: { clienteId: endereco.clienteId, cliente: { empresaId }, NOT: { id: endereco.id } },
          data: { principal: false },
        });
      }
      await tx.clienteEndereco.updateMany({
        where: { id: endereco.id, clienteId: endereco.clienteId, cliente: { empresaId } },
        data: enderecoToData(endereco),
      });
    });
  }

  async delete(empresaId: string, clienteId: string, id: string): Promise<void> {
    await this.prisma.clienteEndereco.deleteMany({
      where: { id, clienteId, cliente: { empresaId } },
    });
  }
}
