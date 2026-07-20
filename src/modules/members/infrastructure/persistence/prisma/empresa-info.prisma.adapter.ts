import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type { EmpresaInfo, EmpresaInfoPort } from "../../../domain/ports";

/** Contexto mínimo da empresa para o módulo: nome, owner e teto de seats. */
@Injectable()
export class EmpresaInfoPrismaAdapter implements EmpresaInfoPort {
  constructor(private readonly prisma: PrismaService) {}

  async getInfo(empresaId: string): Promise<EmpresaInfo | null> {
    const row = await this.prisma.empresa.findUnique({
      where: { id: empresaId },
      select: { id: true, nome: true, ownerId: true, plano: { select: { maxUsuarios: true } } },
    });
    if (!row) return null;
    return {
      id: row.id,
      nome: row.nome,
      ownerId: row.ownerId ?? undefined,
      maxUsuarios: row.plano.maxUsuarios,
    };
  }
}
