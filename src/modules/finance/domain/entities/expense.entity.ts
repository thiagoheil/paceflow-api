import { ValidationError } from "../../../../shared/domain/domain-error";

export type ExpenseCategoria = "ferramenta" | "subcontratado" | "reembolso" | "infra" | "outros";

export const EXPENSE_CATEGORIAS: ExpenseCategoria[] = [
  "ferramenta",
  "subcontratado",
  "reembolso",
  "infra",
  "outros",
];

const DATA_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Despesa da empresa (opcionalmente vinculada a um cliente). Entidade pura. */
export class Expense {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public clienteId: string | undefined,
    public descricao: string,
    public valor: number,
    public data: string, // YYYY-MM-DD
    public categoria: ExpenseCategoria,
    readonly criadoEm: Date,
  ) {}

  static criar(params: {
    id: string;
    empresaId: string;
    clienteId?: string;
    descricao: string;
    valor: number;
    data: string;
    categoria: ExpenseCategoria;
    agora: Date;
  }): Expense {
    Expense.validar(params);
    return new Expense(
      params.id,
      params.empresaId,
      params.clienteId,
      params.descricao.trim(),
      params.valor,
      params.data,
      params.categoria,
      params.agora,
    );
  }

  atualizar(patch: {
    clienteId?: string | null;
    descricao?: string;
    valor?: number;
    data?: string;
    categoria?: ExpenseCategoria;
  }): void {
    const next = {
      descricao: patch.descricao ?? this.descricao,
      valor: patch.valor ?? this.valor,
      data: patch.data ?? this.data,
      categoria: patch.categoria ?? this.categoria,
    };
    Expense.validar(next);
    this.descricao = next.descricao.trim();
    this.valor = next.valor;
    this.data = next.data;
    this.categoria = next.categoria;
    // null desvincula do cliente; undefined mantém
    if (patch.clienteId !== undefined) this.clienteId = patch.clienteId ?? undefined;
  }

  private static validar(p: { descricao: string; valor: number; data: string }): void {
    if (!p.descricao.trim()) {
      throw new ValidationError("A descrição da despesa é obrigatória.", "DESPESA_SEM_DESCRICAO");
    }
    if (!(p.valor > 0)) {
      throw new ValidationError("O valor da despesa deve ser maior que zero.", "DESPESA_VALOR_INVALIDO");
    }
    if (!DATA_RE.test(p.data)) {
      throw new ValidationError("Data inválida (esperado YYYY-MM-DD).", "DESPESA_DATA_INVALIDA");
    }
  }
}
