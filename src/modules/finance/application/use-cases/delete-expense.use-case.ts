import { UseCase } from "../../../../shared/domain/use-case";
import { DespesaNaoEncontradaError } from "../../domain/errors/finance.errors";
import type { ExpenseRepositoryPort } from "../../domain/ports";

export interface DeleteExpenseInput {
  empresaId: string;
  id: string;
}

export class DeleteExpenseUseCase implements UseCase<DeleteExpenseInput, { ok: true }> {
  constructor(private readonly expenses: ExpenseRepositoryPort) {}

  async execute(input: DeleteExpenseInput): Promise<{ ok: true }> {
    const expense = await this.expenses.findById(input.empresaId, input.id);
    if (!expense) throw new DespesaNaoEncontradaError();
    await this.expenses.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
