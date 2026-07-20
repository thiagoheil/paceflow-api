import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Time } from "../../../domain/entities/time.entity";
import type { TimeComContagem, TimesRepositoryPort } from "../../../domain/ports";
import type { Time as PrismaTime } from "@prisma/client";

function toDomain(row: PrismaTime): Time {
  return new Time(row.id, row.empresaId, row.nome, row.cor, row.liderId ?? undefined, row.criadoEm);
}

@Injectable()
export class TimesPrismaRepository implements TimesRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string): Promise<TimeComContagem[]> {
    const rows = await this.prisma.time.findMany({
      where: { empresaId },
      include: { _count: { select: { membros: true } } },
      orderBy: { criadoEm: "asc" },
    });
    return rows.map((row) => ({ time: toDomain(row), membros: row._count.membros }));
  }

  async findById(empresaId: string, id: string): Promise<Time | null> {
    const row = await this.prisma.time.findFirst({ where: { id, empresaId } });
    return row ? toDomain(row) : null;
  }

  async create(time: Time): Promise<void> {
    await this.prisma.time.create({
      data: {
        id: time.id,
        empresaId: time.empresaId,
        nome: time.nome,
        cor: time.cor,
        liderId: time.liderId ?? null,
        criadoEm: time.criadoEm,
      },
    });
  }

  async update(time: Time): Promise<void> {
    await this.prisma.time.update({
      where: { id: time.id },
      data: { nome: time.nome, cor: time.cor, liderId: time.liderId ?? null },
    });
  }

  async deleteComDesvinculo(empresaId: string, id: string): Promise<void> {
    // Desvincular membros e excluir o time são atômicos: nenhum membro fica
    // apontando para um time que não existe mais
    await this.prisma.$transaction(async (tx) => {
      await tx.member.updateMany({
        where: { empresaId, timeId: id },
        data: { timeId: null },
      });
      await tx.time.deleteMany({ where: { id, empresaId } });
    });
  }
}
