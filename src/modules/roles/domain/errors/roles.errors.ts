import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class CargoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Cargo não encontrado.", "CARGO_NAO_ENCONTRADO");
  }
}

/** Os módulos do cargo "admin" são imutáveis — garante que sempre exista acesso total. */
export class CargoAdminImutavelError extends ForbiddenError {
  constructor() {
    super("As permissões do cargo admin não podem ser alteradas.", "CARGO_ADMIN_IMUTAVEL");
  }
}

/** "admin" e "profissional" não podem ser desativados. */
export class CargoNaoDesativavelError extends ConflictError {
  constructor(chave: string) {
    super(`O perfil de sistema "${chave}" não pode ser desativado.`, "CARGO_NAO_DESATIVAVEL");
  }
}

/** Cargos de sistema / não removíveis não podem ser excluídos. */
export class CargoProtegidoError extends ConflictError {
  constructor(nome: string) {
    super(`O perfil "${nome}" é protegido e não pode ser excluído.`, "CARGO_PROTEGIDO");
  }
}

/** O perfil "profissional" é o destino da realocação — precisa existir. */
export class CargoProfissionalAusenteError extends ConflictError {
  constructor() {
    super(
      "Perfil padrão profissional não encontrado para realocar os membros.",
      "CARGO_PROFISSIONAL_AUSENTE",
    );
  }
}

export class ModulosInvalidosError extends ValidationError {
  constructor(detalhe: string) {
    super(`Estrutura de módulos inválida: ${detalhe}`, "MODULOS_INVALIDOS");
  }
}
