import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Cargo as PrismaCargo } from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Cargo } from "../../../domain/entities/cargo.entity";
import { CargoModulos } from "../../../domain/services/permissions";
import type { CargoComContagem, CargoRepositoryPort } from "../../../domain/ports";

/** Converte a linha do Prisma para a entidade — o tipo do Prisma morre aqui. */
function toDomain(row: PrismaCargo): Cargo {
  return new Cargo(
    row.id,
    row.empresaId,
    row.chave ?? undefined,
    row.nome,
    row.modulos as unknown as CargoModulos,
    row.sistema,
    row.ativo,
    row.removivel,
  );
}

@Injectable()
export class CargoPrismaRepository implements CargoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByEmpresa(empresaId: string): Promise<CargoComContagem[]> {
    const rows = await this.prisma.cargo.findMany({
      where: { empresaId },
      include: { _count: { select: { membros: true } } },
      orderBy: [{ sistema: "desc" }, { nome: "asc" }],
    });
    return rows.map((row) => ({ cargo: toDomain(row), membros: row._count.membros }));
  }

  async findById(empresaId: string, id: string): Promise<Cargo | null> {
    // Filtro por empresaId SEMPRE — isolamento de tenant
    const row = await this.prisma.cargo.findFirst({ where: { id, empresaId } });
    return row ? toDomain(row) : null;
  }

  async findByChave(empresaId: string, chave: string): Promise<Cargo | null> {
    const row = await this.prisma.cargo.findFirst({ where: { empresaId, chave } });
    return row ? toDomain(row) : null;
  }

  countMembros(empresaId: string, cargoId: string): Promise<number> {
    return this.prisma.member.count({ where: { empresaId, cargoId } });
  }

  async create(cargo: Cargo): Promise<void> {
    await this.prisma.cargo.create({
      data: {
        id: cargo.id,
        empresaId: cargo.empresaId,
        chave: cargo.chave ?? null,
        nome: cargo.nome,
        modulos: cargo.modulos as unknown as Prisma.InputJsonValue,
        sistema: cargo.sistema,
        ativo: cargo.ativo,
        removivel: cargo.removivel,
      },
    });
  }

  async update(cargo: Cargo): Promise<void> {
    await this.prisma.cargo.updateMany({
      where: { id: cargo.id, empresaId: cargo.empresaId },
      data: {
        nome: cargo.nome,
        modulos: cargo.modulos as unknown as Prisma.InputJsonValue,
        ativo: cargo.ativo,
      },
    });
  }

  async deleteReassigningMembers(
    empresaId: string,
    cargoId: string,
    cargoDestinoId: string,
  ): Promise<void> {
    // Realocação + exclusão em UMA transação: nenhum membro fica sem cargo.
    await this.prisma.$transaction(async (tx) => {
      await tx.member.updateMany({
        where: { empresaId, cargoId },
        data: { cargoId: cargoDestinoId },
      });
      await tx.cargo.deleteMany({ where: { id: cargoId, empresaId } });
    });
  }
}
