import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class UnidadeNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Unidade organizacional não encontrada.", "UNIDADE_NAO_ENCONTRADA");
  }
}

/** Excluir só é permitido em nós-folha (evita órfãos no organograma). */
export class UnidadeComFilhosError extends ConflictError {
  constructor() {
    super(
      "A unidade possui sub-unidades. Remova ou mova os filhos antes de excluir.",
      "UNIDADE_COM_FILHOS",
    );
  }
}

/** Mover uma unidade para dentro da própria descendência criaria um ciclo. */
export class CicloOrganogramaError extends ValidationError {
  constructor() {
    super(
      "Movimento inválido: a unidade não pode ficar abaixo de uma descendente dela.",
      "CICLO_ORGANOGRAMA",
    );
  }
}

export class TimeNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Time não encontrado.", "TIME_NAO_ENCONTRADO");
  }
}

export class MembroNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Membro não encontrado.", "MEMBRO_NAO_ENCONTRADO");
  }
}
