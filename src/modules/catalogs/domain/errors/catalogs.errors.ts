import { NotFoundError, ValidationError } from "../../../../shared/domain/domain-error";

export class LabelNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Label não encontrada.", "LABEL_NAO_ENCONTRADA");
  }
}

/** Toda label tem EXATAMENTE um escopo: board OU cliente. */
export class EscopoLabelInvalidoError extends ValidationError {
  constructor() {
    super(
      "Informe exatamente um escopo para a label: boardId OU clienteId.",
      "ESCOPO_LABEL_INVALIDO",
    );
  }
}

export class TemplateNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Template não encontrado.", "TEMPLATE_NAO_ENCONTRADO");
  }
}

export class BoardNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Board não encontrado.", "BOARD_NAO_ENCONTRADO");
  }
}

export class ClienteNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Cliente não encontrado.", "CLIENTE_NAO_ENCONTRADO");
  }
}

export class ProjetoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Projeto não encontrado.", "PROJETO_NAO_ENCONTRADO");
  }
}
