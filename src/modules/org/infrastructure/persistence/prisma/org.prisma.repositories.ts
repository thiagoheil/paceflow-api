import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  EquipesDoMembro,
  MemberRef,
  MemberTeamsPort,
  ModalidadeTrabalho,
  OrgLookupPort,
  UnidadeOrganizacional,
  UnidadeRepositoryPort,
} from "../../../domain/ports";

type UnidadeRow = {
  id: string;
  empresaId: string;
  parentId: string | null;
  nome: string;
  tipo: string | null;
  ordem: number;
  timeId: string | null;
  criadoEm: Date;
  responsaveis: { member: { id: string; nome: string } }[];
};

function unidadeToDomain(row: UnidadeRow): UnidadeOrganizacional {
  return {
    id: row.id,
    empresaId: row.empresaId,
    parentId: row.parentId ?? undefined,
    nome: row.nome,
    tipo: row.tipo ?? undefined,
    ordem: row.ordem,
    timeId: row.timeId ?? undefined,
    responsaveis: row.responsaveis.map((r) => ({ id: r.member.id, nome: r.member.nome })),
    criadoEm: row.criadoEm,
  };
}

const INCLUDE_RESPONSAVEIS = {
  responsaveis: { include: { member: { select: { id: true, nome: true } } } },
} as const;

@Injectable()
export class UnidadePrismaRepository implements UnidadeRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async listByEmpresa(empresaId: string): Promise<UnidadeOrganizacional[]> {
    const rows = await this.prisma.unidadeOrganizacional.findMany({
      where: { empresaId },
      include: INCLUDE_RESPONSAVEIS,
      orderBy: [{ ordem: "asc" }, { criadoEm: "asc" }],
    });
    return rows.map(unidadeToDomain);
  }

  async findById(empresaId: string, id: string): Promise<UnidadeOrganizacional | null> {
    const row = await this.prisma.unidadeOrganizacional.findFirst({
      where: { id, empresaId },
      include: INCLUDE_RESPONSAVEIS,
    });
    return row ? unidadeToDomain(row) : null;
  }

  countFilhos(empresaId: string, id: string): Promise<number> {
    return this.prisma.unidadeOrganizacional.count({ where: { empresaId, parentId: id } });
  }

  async create(unidade: UnidadeOrganizacional): Promise<void> {
    await this.prisma.unidadeOrganizacional.create({
      data: {
        id: unidade.id,
        empresaId: unidade.empresaId,
        parentId: unidade.parentId ?? null,
        nome: unidade.nome,
        tipo: unidade.tipo ?? null,
        ordem: unidade.ordem,
        timeId: unidade.timeId ?? null,
        criadoEm: unidade.criadoEm,
      },
    });
  }

  async update(unidade: UnidadeOrganizacional): Promise<void> {
    await this.prisma.unidadeOrganizacional.updateMany({
      where: { id: unidade.id, empresaId: unidade.empresaId },
      data: {
        parentId: unidade.parentId ?? null,
        nome: unidade.nome,
        tipo: unidade.tipo ?? null,
        ordem: unidade.ordem,
        timeId: unidade.timeId ?? null,
      },
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.unidadeOrganizacional.deleteMany({ where: { id, empresaId } });
  }

  async setResponsaveis(empresaId: string, unidadeId: string, memberIds: string[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.unidadeResponsavel.deleteMany({ where: { unidadeId } });
      if (memberIds.length > 0) {
        await tx.unidadeResponsavel.createMany({
          data: memberIds.map((memberId) => ({ unidadeId, memberId })),
        });
      }
    });
  }
}

@Injectable()
export class MemberTeamsPrismaAdapter implements MemberTeamsPort {
  constructor(private readonly prisma: PrismaService) {}

  async getEquipes(empresaId: string, memberId: string): Promise<EquipesDoMembro> {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, empresaId },
      include: {
        time: { select: { id: true, nome: true, cor: true } },
        equipesAdicionais: { include: { time: { select: { id: true, nome: true, cor: true } } } },
      },
    });
    if (!member) return { adicionais: [] };
    return {
      principal: member.time ?? undefined,
      adicionais: member.equipesAdicionais.map((e) => e.time),
    };
  }

  async setEquipes(
    empresaId: string,
    memberId: string,
    principalTimeId: string | null,
    adicionaisTimeIds: string[],
  ): Promise<void> {
    // Principal (Member.timeId) + adicionais (member_times) em UMA transação
    await this.prisma.$transaction(async (tx) => {
      await tx.member.updateMany({
        where: { id: memberId, empresaId },
        data: { timeId: principalTimeId },
      });
      await tx.memberTime.deleteMany({ where: { memberId } });
      if (adicionaisTimeIds.length > 0) {
        await tx.memberTime.createMany({
          data: adicionaisTimeIds.map((timeId) => ({ memberId, timeId })),
        });
      }
    });
  }

  async getTimeResponsaveis(empresaId: string, timeId: string): Promise<MemberRef[]> {
    const rows = await this.prisma.timeResponsavel.findMany({
      where: { timeId, time: { empresaId } },
      include: { member: { select: { id: true, nome: true } } },
    });
    return rows.map((r) => r.member);
  }

  async setTimeResponsaveis(empresaId: string, timeId: string, memberIds: string[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.timeResponsavel.deleteMany({ where: { timeId } });
      if (memberIds.length > 0) {
        await tx.timeResponsavel.createMany({
          data: memberIds.map((memberId) => ({ timeId, memberId })),
        });
      }
      // liderId legado acompanha o primeiro responsável (compat com telas antigas)
      await tx.time.updateMany({
        where: { id: timeId, empresaId },
        data: { liderId: memberIds[0] ?? null },
      });
    });
  }

  async setModalidade(
    empresaId: string,
    memberId: string,
    modalidade: ModalidadeTrabalho | null,
  ): Promise<void> {
    await this.prisma.member.updateMany({
      where: { id: memberId, empresaId },
      data: { modalidade },
    });
  }
}

@Injectable()
export class OrgPrismaLookup implements OrgLookupPort {
  constructor(private readonly prisma: PrismaService) {}

  async timeExiste(empresaId: string, timeId: string): Promise<boolean> {
    return (await this.prisma.time.count({ where: { id: timeId, empresaId } })) > 0;
  }

  async membrosExistem(empresaId: string, memberIds: string[]): Promise<boolean> {
    const count = await this.prisma.member.count({
      where: { empresaId, id: { in: memberIds } },
    });
    return count === new Set(memberIds).size;
  }

  async membroExiste(empresaId: string, memberId: string): Promise<boolean> {
    return (await this.prisma.member.count({ where: { id: memberId, empresaId } })) > 0;
  }
}
