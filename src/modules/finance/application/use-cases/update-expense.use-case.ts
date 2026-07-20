import { UseCase } from "../../../../shared/domain/use-case";
import type { ExpenseCategoria } from "../../domain/entities/expense.entity";
import {
  ClienteNaoEncontradoError,
  DespesaNaoEncontradaError,
} from "../../domain/errors/finance.errors";
import type { ExpenseRepositoryPort, FinanceQueryPort } from "../../domain/ports";
import { ExpenseOutput, toExpenseOutput } from "../dtos/expense.output";

export interface UpdateExpenseInput {
  empresaId: string;
  id: string;
  descricao?: string;
  valor?: number;
  data?: string;
  categoria?: ExpenseCategoria;
  /** null desvincula do cliente; undefined mantém o vínculo atual */
  clienteId?: string | null;
}

export class UpdateExpenseUseCase implements UseCase<UpdateExpenseInput, ExpenseOutput> {
  constructor(
    private readonly expenses: ExpenseRepositoryPort,
    private readonly query: FinanceQueryPort,
  ) {}

  async execute(input: UpdateExpenseInput): Promise<ExpenseOutput> {
    const expense = await this.expenses.findById(input.empresaId, input.id);
    if (!expense) throw new DespesaNaoEncontradaError();

    if (input.clienteId) {
      const ok = await this.query.clienteExists(input.empresaId, input.clienteId);
      if (!ok) throw new ClienteNaoEncontradoError();
    }
    expense.atualizar({
      clienteId: input.clienteId,
      descricao: input.descricao,
      valor: input.valor,
      data: input.data,
      categoria: input.categoria,
    });
    await this.expenses.update(expense);
    return toExpenseOutput(expense);
  }
}
