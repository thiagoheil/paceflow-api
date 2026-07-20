// ============================================================================
// Agregado Board — TypeScript PURO (sem Nest/Prisma/HTTP).
// ============================================================================

export class Board {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public clienteId: string,
    public projetoId: string | null,
    public nome: string,
    readonly criadoEm: Date,
  ) {}
}

export class BoardRaia {
  constructor(
    readonly id: string,
    readonly boardId: string,
    public nome: string,
    public cor: string,
    public ordem: number,
  ) {}
}

export class BoardLabel {
  constructor(
    readonly id: string,
    readonly boardId: string,
    public nome: string,
    public cor: string,
  ) {}
}

export type MilestoneStatus = "ativo" | "concluido";

export class Milestone {
  constructor(
    readonly id: string,
    readonly boardId: string,
    public nome: string,
    public descricao: string | null,
    public cor: string,
    public dataInicio: Date | null,
    public dataEntrega: Date | null,
    public status: MilestoneStatus,
    readonly criadoEm: Date,
  ) {}
}

/** Raias-semente de todo board novo (regra de produto). */
export const RAIAS_SEMENTE: ReadonlyArray<{ nome: string; cor: string; ordem: number }> = [
  { nome: "Backlog", cor: "#6B7280", ordem: 0 },
  { nome: "Em produção", cor: "#F59E0B", ordem: 1 },
  { nome: "Concluído", cor: "#10B981", ordem: 2 },
];
