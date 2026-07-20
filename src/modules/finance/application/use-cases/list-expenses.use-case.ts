import { UseCase } from "../../../../shared/domain/use-case";
import type { ExpenseRepositoryPort } from "../../domain/ports";
import { ExpenseOutput, toExpenseOutput } from "../dtos/expense.output";

export interface ListExpensesInput {
  empresaId: string;
  /** Competência YYYY-MM */
  month: string;
}

export class ListExpensesUseCase implements UseCase<ListExpensesInput, ExpenseOutput[]> {
  constructor(private readonly expenses: ExpenseRepositoryPort) {}

  async execute(input: ListExpensesInput): Promise<ExpenseOutput[]> {
    const rows = await this.expenses.listByMonth(input.empresaId, input.month);
    return rows.map(toExpenseOutput);
  }
}
