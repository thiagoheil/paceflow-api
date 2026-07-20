import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type {
  CampoPersonalizado as PrismaCampo,
  Pessoa as PrismaPessoa,
  Recurso as PrismaRecurso,
} from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  CampoPersonalizado,
  CampoPersonalizadoRepositoryPort,
  CampoTipo,
  CamposPersonalizadosValores,
  Pessoa,
  PessoaRepositoryPort,
  PessoaVinculos,
  Recurso,
  RecursoComPessoa,
  RecursoRepositoryPort,
} from "../../../domain/ports";

/** Prisma ⇄ domínio: o tipo do Prisma morre aqui (Decimal→number, Json→tipo). */

function pessoaToDomain(row: PrismaPessoa): Pessoa {
  return {
    id: row.id,
    empresaId: row.empresaId,
    nome: row.nome,
    email: row.email ?? undefined,
    telefone: row.telefone ?? undefined,
    documento: row.documento ?? undefined,
    avatarUrl: row.avatarUrl ?? undefined,
    observacoes: row.observacoes ?? undefined,
    camposPersonalizados: (row.camposPersonalizados ?? {}) as CamposPersonalizadosValores,
    ativo: row.ativo,
    criadoEm: row.criadoEm,
  };
}

function pessoaToData(pessoa: Pessoa) {
  return {
    empresaId: pessoa.empresaId,
    nome: pessoa.nome,
    email: pessoa.email ?? null,
    telefone: pessoa.telefone ?? null,
    documento: pessoa.documento ?? null,
    avatarUrl: pessoa.avatarUrl ?? null,
    observacoes: pessoa.observacoes ?? null,
    camposPersonalizados: pessoa.camposPersonalizados as Prisma.InputJsonValue,
    ativo: pessoa.ativo,
  };
}

@Injectable()
export class PessoaPrismaRepository implements PessoaRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string, filtros: { busca?: string; ativo?: boolean }): Promise<Pessoa[]> {
    // Filtro por empresaId SEMPRE — isolamento de tenant
    const rows = await this.prisma.pessoa.findMany({
      where: {
        empresaId,
        ...(filtros.ativo !== undefined ? { ativo: filtros.ativo } : {}),
        ...(filtros.busca
          ? {
              OR: [
                { nome: { contains: filtros.busca, mode: "insensitive" } },
                { email: { contains: filtros.busca, mode: "insensitive" } },
                { documento: { contains: filtros.busca } },
              ],
            }
          : {}),
      },
      orderBy: { nome: "asc" },
    });
    return rows.map(pessoaToDomain);
  }

  async findById(empresaId: string, id: string): Promise<Pessoa | null> {
    const row = await this.prisma.pessoa.findFirst({ where: { id, empresaId } });
    return row ? pessoaToDomain(row) : null;
  }

  async create(pessoa: Pessoa): Promise<void> {
    await this.prisma.pessoa.create({
      data: { id: pessoa.id, criadoEm: pessoa.criadoEm, ...pessoaToData(pessoa) },
    });
  }

  async update(pessoa: Pessoa): Promise<void> {
    await this.prisma.pessoa.updateMany({
      where: { id: pessoa.id, empresaId: pessoa.empresaId },
      data: pessoaToData(pessoa),
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.pessoa.deleteMany({ where: { id, empresaId } });
  }

  async countVinculos(empresaId: string, id: string): Promise<PessoaVinculos> {
    const [membros, recursos] = await Promise.all([
      this.prisma.member.count({ where: { empresaId, pessoaId: id } }),
      this.prisma.recurso.count({ where: { empresaId, pessoaId: id } }),
    ]);
    return { membros, recursos };
  }
}

function campoToDomain(row: PrismaCampo): CampoPersonalizado {
  return {
    id: row.id,
    empresaId: row.empresaId,
    entidade: row.entidade,
    chave: row.chave,
    rotulo: row.rotulo,
    tipo: row.tipo as CampoTipo,
    obrigatorio: row.obrigatorio,
    opcoes: row.opcoes,
    ordem: row.ordem,
    ativo: row.ativo,
    criadoEm: row.criadoEm,
  };
}

@Injectable()
export class CampoPersonalizadoPrismaRepository implements CampoPersonalizadoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string, entidade: string): Promise<CampoPersonalizado[]> {
    const rows = await this.prisma.campoPersonalizado.findMany({
      where: { empresaId, entidade },
      orderBy: [{ ordem: "asc" }, { criadoEm: "asc" }],
    });
    return rows.map(campoToDomain);
  }

  async findById(empresaId: string, id: string): Promise<CampoPersonalizado | null> {
    const row = await this.prisma.campoPersonalizado.findFirst({ where: { id, empresaId } });
    return row ? campoToDomain(row) : null;
  }

  async findByChave(
    empresaId: string,
    entidade: string,
    chave: string,
  ): Promise<CampoPersonalizado | null> {
    const row = await this.prisma.campoPersonalizado.findFirst({
      where: { empresaId, entidade, chave },
    });
    return row ? campoToDomain(row) : null;
  }

  async create(campo: CampoPersonalizado): Promise<void> {
    await this.prisma.campoPersonalizado.create({ data: campo });
  }

  async update(campo: CampoPersonalizado): Promise<void> {
    await this.prisma.campoPersonalizado.updateMany({
      where: { id: campo.id, empresaId: campo.empresaId },
      data: {
        rotulo: campo.rotulo,
        obrigatorio: campo.obrigatorio,
        opcoes: campo.opcoes,
        ordem: campo.ordem,
        ativo: campo.ativo,
      },
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.campoPersonalizado.deleteMany({ where: { id, empresaId } });
  }
}

function recursoToDomain(row: PrismaRecurso): Recurso {
  return {
    id: row.id,
    empresaId: row.empresaId,
    pessoaId: row.pessoaId,
    nome: row.nome,
    tipo: row.tipo ?? undefined,
    custoHora: row.custoHora === null ? undefined : Number(row.custoHora),
    ativo: row.ativo,
    criadoEm: row.criadoEm,
  };
}

@Injectable()
export class RecursoPrismaRepository implements RecursoRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    empresaId: string,
    filtros: { pessoaId?: string; ativo?: boolean },
  ): Promise<RecursoComPessoa[]> {
    const rows = await this.prisma.recurso.findMany({
      where: {
        empresaId,
        ...(filtros.pessoaId ? { pessoaId: filtros.pessoaId } : {}),
        ...(filtros.ativo !== undefined ? { ativo: filtros.ativo } : {}),
      },
      include: { pessoa: { select: { nome: true } } },
      orderBy: { nome: "asc" },
    });
    return rows.map((row) => ({ ...recursoToDomain(row), pessoaNome: row.pessoa.nome }));
  }

  async findById(empresaId: string, id: string): Promise<Recurso | null> {
    const row = await this.prisma.recurso.findFirst({ where: { id, empresaId } });
    return row ? recursoToDomain(row) : null;
  }

  async create(recurso: Recurso): Promise<void> {
    await this.prisma.recurso.create({
      data: {
        id: recurso.id,
        empresaId: recurso.empresaId,
        pessoaId: recurso.pessoaId,
        nome: recurso.nome,
        tipo: recurso.tipo ?? null,
        custoHora: recurso.custoHora ?? null,
        ativo: recurso.ativo,
        criadoEm: recurso.criadoEm,
      },
    });
  }

  async update(recurso: Recurso): Promise<void> {
    await this.prisma.recurso.updateMany({
      where: { id: recurso.id, empresaId: recurso.empresaId },
      data: {
        nome: recurso.nome,
        tipo: recurso.tipo ?? null,
        custoHora: recurso.custoHora ?? null,
        ativo: recurso.ativo,
      },
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.recurso.deleteMany({ where: { id, empresaId } });
  }
}
