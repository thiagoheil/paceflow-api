import { Injectable } from "@nestjs/common";
import type { BoardLabel as PrismaLabel, CardTemplate as PrismaTemplate } from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import type {
  CardTemplateItem,
  CatalogLookupPort,
  Label,
  LabelCatalogRepositoryPort,
  LabelFiltros,
  TemplateRepositoryPort,
} from "../../../domain/ports";

function labelToDomain(row: PrismaLabel): Label {
  return {
    id: row.id,
    boardId: row.boardId ?? undefined,
    clienteId: row.clienteId ?? undefined,
    nome: row.nome,
    cor: row.cor,
  };
}

/** Escopo de tenant via relações (label não tem empresaId direto). */
const TENANT_WHERE = (empresaId: string) => ({
  OR: [{ board: { empresaId } }, { cliente: { empresaId } }],
});

@Injectable()
export class LabelCatalogPrismaRepository implements LabelCatalogRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string, filtros: LabelFiltros): Promise<Label[]> {
    const rows = await this.prisma.boardLabel.findMany({
      where: {
        ...TENANT_WHERE(empresaId),
        ...(filtros.boardId ? { boardId: filtros.boardId } : {}),
        ...(filtros.clienteId ? { clienteId: filtros.clienteId } : {}),
      },
      orderBy: { nome: "asc" },
    });
    return rows.map(labelToDomain);
  }

  async findById(empresaId: string, id: string): Promise<Label | null> {
    const row = await this.prisma.boardLabel.findFirst({
      where: { id, ...TENANT_WHERE(empresaId) },
    });
    return row ? labelToDomain(row) : null;
  }

  async create(_empresaId: string, label: Label): Promise<void> {
    await this.prisma.boardLabel.create({
      data: {
        id: label.id,
        boardId: label.boardId ?? null,
        clienteId: label.clienteId ?? null,
        nome: label.nome,
        cor: label.cor,
      },
    });
  }

  async update(empresaId: string, label: Label): Promise<void> {
    await this.prisma.boardLabel.updateMany({
      where: { id: label.id, ...TENANT_WHERE(empresaId) },
      data: { nome: label.nome, cor: label.cor },
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.boardLabel.deleteMany({ where: { id, ...TENANT_WHERE(empresaId) } });
  }
}

function templateToDomain(row: PrismaTemplate): CardTemplateItem {
  return {
    id: row.id,
    empresaId: row.empresaId,
    clienteId: row.clienteId ?? undefined,
    nome: row.nome,
    icone: row.icone ?? undefined,
    tituloBase: row.tituloBase ?? undefined,
    descricaoBase: row.descricaoBase ?? undefined,
    raiaId: row.raiaId ?? undefined,
    projetoId: row.projetoId ?? undefined,
    horasEstimadas: row.horasEstimadas === null ? undefined : Number(row.horasEstimadas),
    labelIds: row.labelIds,
    criadoEm: row.criadoEm,
  };
}

function templateToData(template: CardTemplateItem) {
  return {
    clienteId: template.clienteId ?? null,
    nome: template.nome,
    icone: template.icone ?? null,
    tituloBase: template.tituloBase ?? null,
    descricaoBase: template.descricaoBase ?? null,
    raiaId: template.raiaId ?? null,
    projetoId: template.projetoId ?? null,
    horasEstimadas: template.horasEstimadas ?? null,
    labelIds: template.labelIds,
  };
}

@Injectable()
export class TemplatePrismaRepository implements TemplateRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string, clienteId?: string): Promise<CardTemplateItem[]> {
    const rows = await this.prisma.cardTemplate.findMany({
      where: {
        empresaId,
        // Com clienteId: globais (null) + os do cliente. Sem: todos.
        ...(clienteId ? { OR: [{ clienteId: null }, { clienteId }] } : {}),
      },
      orderBy: { nome: "asc" },
    });
    return rows.map(templateToDomain);
  }

  async findById(empresaId: string, id: string): Promise<CardTemplateItem | null> {
    const row = await this.prisma.cardTemplate.findFirst({ where: { id, empresaId } });
    return row ? templateToDomain(row) : null;
  }

  async create(template: CardTemplateItem): Promise<void> {
    await this.prisma.cardTemplate.create({
      data: {
        id: template.id,
        empresaId: template.empresaId,
        criadoEm: template.criadoEm,
        ...templateToData(template),
      },
    });
  }

  async update(template: CardTemplateItem): Promise<void> {
    await this.prisma.cardTemplate.updateMany({
      where: { id: template.id, empresaId: template.empresaId },
      data: templateToData(template),
    });
  }

  async delete(empresaId: string, id: string): Promise<void> {
    await this.prisma.cardTemplate.deleteMany({ where: { id, empresaId } });
  }
}

@Injectable()
export class CatalogPrismaLookup implements CatalogLookupPort {
  constructor(private readonly prisma: PrismaService) {}

  async boardExiste(empresaId: string, boardId: string): Promise<boolean> {
    return (await this.prisma.board.count({ where: { id: boardId, empresaId } })) > 0;
  }

  async clienteExiste(empresaId: string, clienteId: string): Promise<boolean> {
    return (await this.prisma.cliente.count({ where: { id: clienteId, empresaId } })) > 0;
  }

  async projetoExiste(empresaId: string, projetoId: string): Promise<boolean> {
    return (await this.prisma.projeto.count({ where: { id: projetoId, empresaId } })) > 0;
  }
}
