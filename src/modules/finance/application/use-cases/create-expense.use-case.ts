import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Expense, type ExpenseCategoria } from "../../domain/entities/expense.entity";
import { ClienteNaoEncontradoError } from "../../domain/errors/finance.errors";
import type { ExpenseRepositoryPort, FinanceQueryPort } from "../../domain/ports";
import { ExpenseOutput, toExpenseOutput } from "../dtos/expense.output";

export interface CreateExpenseInput {
  empresaId: string;
  descricao: string;
  valor: number;
  data: string; // YYYY-MM-DD
  categoria: ExpenseCategoria;
  clienteId?: string;
}

export class CreateExpenseUseCase implements UseCase<CreateExpenseInput, ExpenseOutput> {
  constructor(
    private readonly expenses: ExpenseRepositoryPort,
    private readonly query: FinanceQueryPort,
  ) {}

  async execute(input: CreateExpenseInput): Promise<ExpenseOutput> {
    if (input.clienteId) {
      const ok = await this.query.clienteExists(input.empresaId, input.clienteId);
      if (!ok) throw new ClienteNaoEncontradoError();
    }
    const expense = Expense.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
      clienteId: input.clienteId,
      descricao: input.descricao,
      valor: input.valor,
      data: input.data,
      categoria: input.categoria,
      agora: new Date(),
    });
    await this.expenses.create(expense);
    return toExpenseOutput(expense);
  }
}
