import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Convite } from "../../../domain/entities/convite.entity";
import { Member } from "../../../domain/entities/member.entity";
import type { ConviteRepositoryPort } from "../../../domain/ports";
import type { Convite as PrismaConvite } from "@prisma/client";

function toDomain(row: PrismaConvite): Convite {
  return new Convite(
    row.id,
    row.empresaId,
    row.memberId,
    row.email,
    row.token,
    row.expiraEm,
    row.aceitoEm ?? undefined,
    row.criadoEm,
  );
}

@Injectable()
export class ConvitePrismaRepository implements ConviteRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findByToken(token: string): Promise<Convite | null> {
    // Aceite é público: o token (uuid único) é a própria credencial
    const row = await this.prisma.convite.findUnique({ where: { token } });
    return row ? toDomain(row) : null;
  }

  async findByMemberId(empresaId: string, memberId: string): Promise<Convite | null> {
    const row = await this.prisma.convite.findFirst({ where: { empresaId, memberId } });
    return row ? toDomain(row) : null;
  }

  async createWithMember(member: Member, convite: Convite): Promise<void> {
    // Membro convidado + convite nascem juntos: sem convite órfão nem membro sem token
    await this.prisma.$transaction(async (tx) => {
      await tx.member.create({
        data: {
          id: member.id,
          empresaId: member.empresaId,
          userId: member.userId ?? null,
          nome: member.nome,
          email: member.email,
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
          criadoEm: member.criadoEm,
        },
      });
      await tx.convite.create({
        data: {
          id: convite.id,
          empresaId: convite.empresaId,
          memberId: convite.memberId,
          email: convite.email,
          token: convite.token,
          expiraEm: convite.expiraEm,
          criadoEm: convite.criadoEm,
        },
      });
    });
  }

  async update(convite: Convite): Promise<void> {
    await this.prisma.convite.update({
      where: { id: convite.id },
      data: {
        token: convite.token,
        expiraEm: convite.expiraEm,
        aceitoEm: convite.aceitoEm ?? null,
      },
    });
  }

  async aceitar(member: Member, convite: Convite): Promise<void> {
    // Ativação do membro e marcação do convite são atômicas
    await this.prisma.$transaction(async (tx) => {
      await tx.member.update({
        where: { id: member.id },
        data: { userId: member.userId, nome: member.nome, status: member.status, ativo: true },
      });
      await tx.convite.update({
        where: { id: convite.id },
        data: { aceitoEm: convite.aceitoEm },
      });
    });
  }
}
