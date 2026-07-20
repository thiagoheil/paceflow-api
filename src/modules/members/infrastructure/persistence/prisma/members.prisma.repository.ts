import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Member } from "../../../domain/entities/member.entity";
import type { MemberComNomes, MembersRepositoryPort } from "../../../domain/ports";
import { memberToDomain } from "./member.mapper";

@Injectable()
export class MembersPrismaRepository implements MembersRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string): Promise<MemberComNomes[]> {
    const rows = await this.prisma.member.findMany({
      where: { empresaId },
      include: { cargo: { select: { nome: true } }, time: { select: { nome: true } } },
      orderBy: { criadoEm: "asc" },
    });
    return rows.map((row) => ({
      member: memberToDomain(row),
      cargoNome: row.cargo.nome,
      timeNome: row.time?.nome,
    }));
  }

  async findById(empresaId: string, id: string): Promise<Member | null> {
    // Filtro por empresaId SEMPRE — isolamento de tenant
    const row = await this.prisma.member.findFirst({ where: { id, empresaId } });
    return row ? memberToDomain(row) : null;
  }

  async findByIdComNomes(empresaId: string, id: string): Promise<MemberComNomes | null> {
    const row = await this.prisma.member.findFirst({
      where: { id, empresaId },
      include: { cargo: { select: { nome: true } }, time: { select: { nome: true } } },
    });
    if (!row) return null;
    return { member: memberToDomain(row), cargoNome: row.cargo.nome, timeNome: row.time?.nome };
  }

  async findByEmail(empresaId: string, email: string): Promise<Member | null> {
    const row = await this.prisma.member.findFirst({ where: { empresaId, email } });
    return row ? memberToDomain(row) : null;
  }

  async countAtivos(empresaId: string): Promise<number> {
    return this.prisma.member.count({ where: { empresaId, ativo: true } });
  }

  async update(member: Member): Promise<void> {
    await this.prisma.member.update({
      where: { id: member.id },
      data: {
        userId: member.userId ?? null,
        nome: member.nome,
        cargoId: member.cargoId,
        timeId: member.timeId ?? null,
        status: member.status,
        ativo: member.ativo,
        custoHora: member.custoHora,
        contratoTipo: member.contrato.tipo,
        contratoPeriodo: member.contrato.periodo,
        contratoHorasLimite: member.contrato.horasLimite,
        contratoValorMensal: member.contrato.valorMensal ?? null,
        capacidadeSemanal: member.capacidadeSemanal,
        prefTema: member.preferencias.prefTema ?? null,
        prefFormato24h: member.preferencias.prefFormato24h ?? null,
        prefSemanaInicio: member.preferencias.prefSemanaInicio ?? null,
        prefTimezone: member.preferencias.prefTimezone ?? null,
      },
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    // deleteMany com empresaId: nunca apaga linha de outro tenant
    await this.prisma.member.deleteMany({ where: { id, empresaId } });
  }
}
