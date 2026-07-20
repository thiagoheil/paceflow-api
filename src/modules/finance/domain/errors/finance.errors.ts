import { NotFoundError } from "../../../../shared/domain/domain-error";

export class DespesaNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Despesa não encontrada.", "DESPESA_NAO_ENCONTRADA");
  }
}

export class ClienteNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Cliente não encontrado.", "CLIENTE_NAO_ENCONTRADO");
  }
}
