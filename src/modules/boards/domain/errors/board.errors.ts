import {
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class BoardNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Board não encontrado.", "BOARD_NAO_ENCONTRADO");
  }
}

export class RaiaNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Raia não encontrada neste board.", "RAIA_NAO_ENCONTRADA");
  }
}

export class LabelNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Label não encontrada neste board.", "LABEL_NAO_ENCONTRADA");
  }
}

export class MarcoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Marco não encontrado neste board.", "MARCO_NAO_ENCONTRADO");
  }
}

export class CardNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Card não encontrado.", "CARD_NAO_ENCONTRADO");
  }
}

export class ComentarioNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Comentário não encontrado.", "COMENTARIO_NAO_ENCONTRADO");
  }
}

export class AnexoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Anexo não encontrado.", "ANEXO_NAO_ENCONTRADO");
  }
}

export class TemplateNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Template de card não encontrado.", "TEMPLATE_NAO_ENCONTRADO");
  }
}

export class ClienteNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Cliente não encontrado.", "CLIENTE_NAO_ENCONTRADO");
  }
}

export class ProjetoInvalidoError extends ValidationError {
  constructor() {
    super("Projeto inválido: não pertence ao cliente deste board.", "PROJETO_INVALIDO");
  }
}

export class ProjetoObrigatorioError extends ValidationError {
  constructor() {
    super("Todo card precisa estar vinculado a um projeto.", "PROJETO_OBRIGATORIO");
  }
}

export class ResponsavelInvalidoError extends ValidationError {
  constructor() {
    super("Responsável inválido: não é membro desta empresa.", "RESPONSAVEL_INVALIDO");
  }
}

export class LabelForaDoBoardError extends ValidationError {
  constructor() {
    super("Uma ou mais labels não pertencem a este board.", "LABEL_FORA_DO_BOARD");
  }
}

export class SomenteAutorExcluiComentarioError extends ForbiddenError {
  constructor() {
    super("Apenas o autor pode excluir o comentário.", "SOMENTE_AUTOR_EXCLUI_COMENTARIO");
  }
}
