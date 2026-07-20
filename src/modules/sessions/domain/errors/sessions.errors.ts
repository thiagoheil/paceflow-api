import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class PeriodoInvalidoError extends ValidationError {
  constructor() {
    super("O fim da sessão precisa ser depois do início.", "PERIODO_INVALIDO");
  }
}

/** Excedeu o limite e a empresa bloqueia ao exceder → 400 definitivo. */
export class LimiteExcedidoError extends ValidationError {
  constructor(mensagem: string) {
    super(mensagem, "LIMITE_EXCEDIDO");
  }
}

/**
 * Excedeu o limite mas a empresa NÃO bloqueia: o front mostra o confirm e
 * reenvia com ?force=true.
 */
export class ConfirmacaoNecessariaError extends ValidationError {
  constructor(mensagem: string) {
    super(mensagem, "CONFIRMACAO_NECESSARIA");
  }
}

export class SessaoNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Sessão não encontrada.", "SESSAO_NAO_ENCONTRADA");
  }
}

export class SessaoFaturadaError extends ConflictError {
  constructor() {
    super("Sessão faturada não pode ser alterada ou excluída.", "SESSAO_FATURADA");
  }
}

export class TransicaoInvalidaError extends ConflictError {
  constructor(atual: string, novo: string) {
    super(`Transição de timesheet inválida: ${atual} → ${novo}.`, "TRANSICAO_INVALIDA");
  }
}

export class ForaDoEscopoError extends ForbiddenError {
  constructor(mensagem = "Membro fora do seu escopo de dados.") {
    super(mensagem, "FORA_DO_ESCOPO");
  }
}

export class SemPermissaoError extends ForbiddenError {
  constructor(permissao: string) {
    super(`Permissão necessária: ${permissao}.`, "SEM_PERMISSAO");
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

export class CardNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Card não encontrado.", "CARD_NAO_ENCONTRADO");
  }
}

export class MembroNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Membro não encontrado.", "MEMBRO_NAO_ENCONTRADO");
  }
}
