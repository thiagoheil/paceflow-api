import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  LiberacaoHoras,
  LiberacaoHorasRepositoryPort,
} from "../../../domain/ports";
import type { LiberacaoHoras as PrismaLiberacao } from "@prisma/client";

function toDomain(row: PrismaLiberacao): LiberacaoHoras {
  return {
    id: row.id,
    membroId: row.membroId,
    projetoId: row.projetoId,
    competencia: row.competencia,
    horas: Number(row.horas),
    definidoPor: row.definidoPor,
    definidoEm: row.definidoEm,
    observacao: row.observacao ?? undefined,
  };
}

@Injectable()
export class LiberacaoHorasPrismaRepository implements LiberacaoHorasRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByMember(
    empresaId: string,
    membroId: string,
    competencia?: string,
  ): Promise<LiberacaoHoras[]> {
    const rows = await this.prisma.liberacaoHoras.findMany({
      where: { empresaId, membroId, ...(competencia ? { competencia } : {}) },
      orderBy: { definidoEm: "desc" },
    });
    return rows.map(toDomain);
  }

  async create(params: {
    empresaId: string;
    membroId: string;
    projetoId: string;
    competencia: string;
    horas: number;
    definidoPor: string;
    observacao?: string;
  }): Promise<LiberacaoHoras> {
    const row = await this.prisma.liberacaoHoras.create({
      data: {
        empresaId: params.empresaId,
        membroId: params.membroId,
        projetoId: params.projetoId,
        competencia: params.competencia,
        horas: params.horas,
        definidoPor: params.definidoPor,
        observacao: params.observacao ?? null,
      },
    });
    return toDomain(row);
  }

  async delete(empresaId: string, membroId: string, id: string): Promise<boolean> {
    const result = await this.prisma.liberacaoHoras.deleteMany({
      where: { id, empresaId, membroId },
    });
    return result.count > 0;
  }

  async existeProjeto(empresaId: string, projetoId: string): Promise<boolean> {
    const count = await this.prisma.projeto.count({ where: { id: projetoId, empresaId } });
    return count > 0;
  }
}
