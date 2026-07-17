import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { AssinaturaStatus, Empresa } from "../../../domain/entities/empresa.entity";
import { Member } from "../../../domain/entities/member.entity";
import type { CargoPadrao, EmpresaRepositoryPort } from "../../../domain/ports";
import type { Empresa as PrismaEmpresa } from "@prisma/client";

function toDomain(row: PrismaEmpresa): Empresa {
  return new Empresa(
    row.id,
    row.nome,
    row.cnpj ?? undefined,
    row.planoId,
    row.status as AssinaturaStatus,
    row.trialFim ?? undefined,
    row.ownerId ?? undefined,
    row.criadoEm,
  );
}

@Injectable()
export class EmpresaPrismaRepository implements EmpresaRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Empresa | null> {
    const row = await this.prisma.empresa.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async createWithDefaults(params: {
    empresa: Empresa;
    owner: Member;
    cargosPadrao: CargoPadrao[];
  }): Promise<void> {
    const { empresa, owner, cargosPadrao } = params;
    // Agregado do signup em UMA transação
    await this.prisma.$transaction(async (tx) => {
      await tx.empresa.create({
        data: {
          id: empresa.id,
          nome: empresa.nome,
          cnpj: empresa.cnpj,
          planoId: empresa.planoId,
          status: empresa.status,
          trialFim: empresa.trialFim,
          criadoEm: empresa.criadoEm,
        },
      });
      for (const cargo of cargosPadrao) {
        await tx.cargo.create({
          data: {
            id: cargo.id,
            empresaId: empresa.id,
            chave: cargo.chave,
            nome: cargo.nome,
            modulos: cargo.modulos as unknown as Prisma.InputJsonValue,
            sistema: true,
            removivel: false,
          },
        });
      }
      await tx.member.create({
        data: {
          id: owner.id,
          empresaId: empresa.id,
          userId: owner.userId,
          nome: owner.nome,
          email: owner.email,
          cargoId: owner.cargoId,
          status: owner.status,
          ativo: owner.ativo,
          criadoEm: owner.criadoEm,
        },
      });
      await tx.empresa.update({
        where: { id: empresa.id },
        data: { ownerId: owner.id },
      });
    });
  }
}
