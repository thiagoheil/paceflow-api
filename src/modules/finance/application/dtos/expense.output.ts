import { Expense } from "../../domain/entities/expense.entity";
import type { ExpenseCategoria } from "../../domain/entities/expense.entity";

export interface ExpenseOutput {
  id: string;
  clienteId: string | null;
  descricao: string;
  valor: number;
  data: string;
  categoria: ExpenseCategoria;
  criadoEm: string;
}

export function toExpenseOutput(e: Expense): ExpenseOutput {
  return {
    id: e.id,
    clienteId: e.clienteId ?? null,
    descricao: e.descricao,
    valor: e.valor,
    data: e.data,
    categoria: e.categoria,
    criadoEm: e.criadoEm.toISOString(),
  };
}
