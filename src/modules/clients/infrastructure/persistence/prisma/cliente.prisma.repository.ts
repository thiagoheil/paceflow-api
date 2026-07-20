import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Cliente as PrismaCliente } from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import {
  Cliente,
  ClienteStatus,
  ClienteTipo,
} from "../../../domain/entities/cliente.entity";
import { HorarioPadrao } from "../../../domain/services/horarios";
import type {
  ClienteComAgregados,
  ClienteFiltros,
  ClienteRepositoryPort,
} from "../../../domain/ports";

/** Prisma ⇄ domínio: o tipo do Prisma morre aqui (Decimal→number, Json→tipo). */
function toDomain(row: PrismaCliente): Cliente {
  return new Cliente(
    row.id,
    row.empresaId,
    row.organizacaoId ?? undefined,
    row.nome,
    row.razaoSocial ?? undefined,
    row.nomeFantasia ?? undefined,
    row.cnpj ?? undefined,
    row.cor,
    row.tipo as ClienteTipo,
    row.status as ClienteStatus,
    Number(row.metaMensal),
    row.valorHora === null ? undefined : Number(row.valorHora),
    row.prazo ?? undefined,
    row.observacoes ?? undefined,
    row.horariosPadrao as unknown as HorarioPadrao[],
    row.criadoEm,
  );
}

function toData(cliente: Cliente) {
  return {
    empresaId: cliente.empresaId,
    organizacaoId: cliente.organizacaoId ?? null,
    nome: cliente.nome,
    razaoSocial: cliente.razaoSocial ?? null,
    nomeFantasia: cliente.nomeFantasia ?? null,
    cnpj: cliente.cnpj ?? null,
    cor: cliente.cor,
    tipo: cliente.tipo,
    status: cliente.status,
    metaMensal: cliente.metaMensal,
    valorHora: cliente.valorHora ?? null,
    prazo: cliente.prazo ?? null,
    observacoes: cliente.observacoes ?? null,
    horariosPadrao: cliente.horariosPadrao as unknown as Prisma.InputJsonValue,
  };
}

@Injectable()
export class ClientePrismaRepository implements ClienteRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    empresaId: string,
    filtros: ClienteFiltros,
    competencia: string,
  ): Promise<ClienteComAgregados[]> {
    // Filtro por empresaId SEMPRE — isolamento de tenant
    const rows = await this.prisma.cliente.findMany({
      where: {
        empresaId,
        ...(filtros.status ? { status: filtros.status } : {}),
        ...(filtros.tipo ? { tipo: filtros.tipo } : {}),
        ...(filtros.organizacaoId ? { organizacaoId: filtros.organizacaoId } : {}),
      },
      include: { _count: { select: { projetos: true } } },
      orderBy: { criadoEm: "asc" },
    });
    if (rows.length === 0) return [];

    const somas = await this.prisma.sessao.groupBy({
      by: ["clienteId"],
      where: {
        empresaId,
        clienteId: { in: rows.map((r) => r.id) },
        data: { startsWith: `${competencia}-` }, // Sessao.data = "YYYY-MM-DD"
      },
      _sum: { duracao: true },
    });
    const minutosPorCliente = new Map(somas.map((s) => [s.clienteId, s._sum.duracao ?? 0]));

    return rows.map((row) => ({
      cliente: toDomain(row),
      minutosMes: minutosPorCliente.get(row.id) ?? 0,
      projetos: row._count.projetos,
    }));
  }

  async findById(empresaId: string, id: string): Promise<Cliente | null> {
    const row = await this.prisma.cliente.findFirst({ where: { id, empresaId } });
    return row ? toDomain(row) : null;
  }

  async create(cliente: Cliente): Promise<void> {
    await this.prisma.cliente.create({
      data: { id: cliente.id, criadoEm: cliente.criadoEm, ...toData(cliente) },
    });
  }

  async update(cliente: Cliente): Promise<void> {
    await this.prisma.cliente.updateMany({
      where: { id: cliente.id, empresaId: cliente.empresaId },
      data: toData(cliente),
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.cliente.deleteMany({ where: { id, empresaId } });
  }

  async countSessoes(empresaId: string, clienteId: string): Promise<number> {
    return this.prisma.sessao.count({ where: { empresaId, clienteId } });
  }
}
