import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Member, MemberStatus } from "../../../domain/entities/member.entity";
import type { MemberRepositoryPort } from "../../../domain/ports";
import type { Member as PrismaMember } from "@prisma/client";

function toDomain(row: PrismaMember): Member {
  return new Member(
    row.id,
    row.empresaId,
    row.userId ?? undefined,
    row.nome,
    row.email,
    row.cargoId,
    row.status as MemberStatus,
    row.ativo,
    row.criadoEm,
  );
}

@Injectable()
export class MemberPrismaRepository implements MemberRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(empresaId: string, id: string): Promise<Member | null> {
    // Filtro por empresaId SEMPRE — isolamento de tenant
    const row = await this.prisma.member.findFirst({ where: { id, empresaId } });
    return row ? toDomain(row) : null;
  }

  async findByUserId(userId: string): Promise<Member[]> {
    const rows = await this.prisma.member.findMany({
      where: { userId },
      orderBy: { criadoEm: "asc" },
    });
    return rows.map(toDomain);
  }
}
