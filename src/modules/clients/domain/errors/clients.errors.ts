import { ConflictError, NotFoundError } from "../../../../shared/domain/domain-error";

export class ClienteNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Cliente não encontrado.", "CLIENTE_NAO_ENCONTRADO");
  }
}

export class OrganizacaoNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Organização não encontrada.", "ORGANIZACAO_NAO_ENCONTRADA");
  }
}

/** Regra de produto: encerramento é definitivo — cliente encerrado não reabre. */
export class ClienteEncerradoDefinitivoError extends ConflictError {
  constructor() {
    super(
      "Cliente encerrado não pode ser reaberto — o encerramento é definitivo.",
      "CLIENTE_ENCERRADO_DEFINITIVO",
    );
  }
}

/** Excluir cascatearia as sessões — horas históricas não podem sumir. */
export class ClienteComSessoesError extends ConflictError {
  constructor() {
    super(
      "Este cliente possui sessões registradas e não pode ser excluído. Encerre o cliente para preservar o histórico de horas.",
      "CLIENTE_COM_SESSOES",
    );
  }
}
