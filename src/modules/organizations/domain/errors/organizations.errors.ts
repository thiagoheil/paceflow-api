import { NotFoundError, ValidationError } from "../../../../shared/domain/domain-error";

export class OrganizacaoNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Organização não encontrada.", "ORGANIZACAO_NAO_ENCONTRADA");
  }
}

export class RazaoSocialObrigatoriaError extends ValidationError {
  constructor() {
    super("Informe a razão social da organização.", "RAZAO_SOCIAL_OBRIGATORIA");
  }
}

export class ContatoSemNomeError extends ValidationError {
  constructor() {
    super("Todo contato precisa de um nome.", "CONTATO_SEM_NOME");
  }
}
