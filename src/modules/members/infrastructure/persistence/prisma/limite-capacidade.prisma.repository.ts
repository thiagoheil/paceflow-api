import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  LimiteCapacidade,
  LimiteCapacidadeRepositoryPort,
} from "../../../domain/ports";
import type { LimiteHoras as PrismaLimiteHoras } from "@prisma/client";

function toDomain(row: PrismaLimiteHoras): LimiteCapacidade {
  return {
    id: row.id,
    memberId: row.memberId ?? "",
    semanaInicio: row.semanaInicio,
    horas: Number(row.horas),
    definidoPor: row.definidoPor,
    definidoEm: row.definidoEm,
    observacao: row.observacao ?? undefined,
  };
}

@Injectable()
export class LimiteCapacidadePrismaRepository implements LimiteCapacidadeRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByMember(empresaId: string, memberId: string): Promise<LimiteCapacidade[]> {
    // LimiteHoras não carrega empresaId: o isolamento vem do membro do tenant
    const rows = await this.prisma.limiteHoras.findMany({
      where: { memberId, member: { empresaId } },
      orderBy: { semanaInicio: "desc" },
    });
    return rows.map(toDomain);
  }

  async upsert(params: {
    empresaId: string;
    memberId: string;
    semanaInicio: string;
    horas: number;
    definidoPor: string;
  }): Promise<LimiteCapacidade> {
    const row = await this.prisma.limiteHoras.upsert({
      where: {
        memberId_semanaInicio: { memberId: params.memberId, semanaInicio: params.semanaInicio },
      },
      create: {
        memberId: params.memberId,
        semanaInicio: params.semanaInicio,
        horas: params.horas,
        definidoPor: params.definidoPor,
      },
      update: {
        horas: params.horas,
        definidoPor: params.definidoPor,
        definidoEm: new Date(),
      },
    });
    return toDomain(row);
  }
}
