import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { Board, BoardRaia } from "../../../domain/entities/board.entity";
import type { ClienteLookupPort, ProjetoLookupPort, ProjetoRef } from "../../../domain/ports";
import type { BoardsOverviewFiltros, BoardsOverviewPort } from "../../../domain/ports/overview";
import { BoardSummary } from "../../../domain/read-models";

const SUMMARY_INCLUDE = {
  cliente: { select: { nome: true } },
  projeto: { select: { nome: true } },
  _count: { select: { cards: true } },
} as const;

type SummaryRow = Prisma.BoardGetPayload<{ include: typeof SUMMARY_INCLUDE }>;

function toSummary(row: SummaryRow): BoardSummary {
  return {
    id: row.id,
    nome: row.nome,
    clienteId: row.clienteId,
    clienteNome: row.cliente.nome,
    projetoId: row.projetoId,
    projetoNome: row.projeto?.nome ?? null,
    totalCards: row._count.cards,
    criadoEm: row.criadoEm,
  };
}

@Injectable()
export class BoardsOverviewPrismaRepository implements BoardsOverviewPort {
  constructor(private readonly prisma: PrismaService) {}

  async list(empresaId: string, filtros: BoardsOverviewFiltros): Promise<BoardSummary[]> {
    const { clienteId, participanteId } = filtros;
    const rows = await this.prisma.board.findMany({
      where: {
        empresaId,
        ...(clienteId ? { clienteId } : {}),
        // Participação: responsável por card, alocado no projeto ou com sessão
        ...(participanteId
          ? {
              OR: [
                { cards: { some: { responsavelId: participanteId } } },
                { projeto: { alocacoes: { some: { membroId: participanteId } } } },
                { cards: { some: { sessoes: { some: { responsavelId: participanteId } } } } },
              ],
            }
          : {}),
      },
      include: SUMMARY_INCLUDE,
      orderBy: { criadoEm: "asc" },
    });
    return rows.map(toSummary);
  }

  async createWithRaias(board: Board, raias: BoardRaia[]): Promise<BoardSummary> {
    const row = await this.prisma.$transaction(async (tx) => {
      await tx.board.create({
        data: {
          id: board.id,
          empresaId: board.empresaId,
          clienteId: board.clienteId,
          projetoId: board.projetoId,
          nome: board.nome,
          criadoEm: board.criadoEm,
        },
      });
      await tx.boardRaia.createMany({
        data: raias.map((raia) => ({
          id: raia.id,
          boardId: raia.boardId,
          nome: raia.nome,
          cor: raia.cor,
          ordem: raia.ordem,
        })),
      });
      return tx.board.findUniqueOrThrow({ where: { id: board.id }, include: SUMMARY_INCLUDE });
    });
    return toSummary(row);
  }
}

@Injectable()
export class ClientePrismaLookup implements ClienteLookupPort {
  constructor(private readonly prisma: PrismaService) {}

  async exists(empresaId: string, clienteId: string): Promise<boolean> {
    return (await this.prisma.cliente.count({ where: { id: clienteId, empresaId } })) > 0;
  }
}

@Injectable()
export class ProjetoPrismaLookup implements ProjetoLookupPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(empresaId: string, projetoId: string): Promise<ProjetoRef | null> {
    const row = await this.prisma.projeto.findFirst({
      where: { id: projetoId, empresaId },
      select: { id: true, nome: true, clienteId: true },
    });
    return row ?? null;
  }
}
