import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type { OrganizacaoLookupPort, OrganizacaoResumo } from "../../../domain/ports";

@Injectable()
export class OrganizacaoPrismaLookup implements OrganizacaoLookupPort {
  constructor(private readonly prisma: PrismaService) {}

  async exists(empresaId: string, organizacaoId: string): Promise<boolean> {
    const count = await this.prisma.organizacao.count({
      where: { id: organizacaoId, empresaId },
    });
    return count > 0;
  }

  async findResumo(empresaId: string, organizacaoId: string): Promise<OrganizacaoResumo | null> {
    const row = await this.prisma.organizacao.findFirst({
      where: { id: organizacaoId, empresaId },
      select: { id: true, razaoSocial: true, nomeFantasia: true, cnpj: true },
    });
    if (!row) return null;
    return {
      id: row.id,
      razaoSocial: row.razaoSocial,
      nomeFantasia: row.nomeFantasia ?? undefined,
      cnpj: row.cnpj ?? undefined,
    };
  }
}
