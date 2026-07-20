import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class PessoaNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Pessoa não encontrada.", "PESSOA_NAO_ENCONTRADA");
  }
}

/** Pessoa com usuário do sistema ou recurso vinculado não pode ser excluída. */
export class PessoaComVinculosError extends ConflictError {
  constructor() {
    super(
      "A pessoa possui usuário do sistema ou recurso vinculado e não pode ser excluída.",
      "PESSOA_COM_VINCULOS",
    );
  }
}

export class CampoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Campo personalizado não encontrado.", "CAMPO_NAO_ENCONTRADO");
  }
}

export class CampoChaveDuplicadaError extends ConflictError {
  constructor(chave: string) {
    super(`Já existe um campo com a chave "${chave}".`, "CAMPO_CHAVE_DUPLICADA");
  }
}

export class CampoValorInvalidoError extends ValidationError {
  constructor(detalhe: string) {
    super(`Campos personalizados inválidos: ${detalhe}`, "CAMPO_VALOR_INVALIDO");
  }
}

export class RecursoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Recurso não encontrado.", "RECURSO_NAO_ENCONTRADO");
  }
}
