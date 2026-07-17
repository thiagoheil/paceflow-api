import {
  ConflictError,
  UnauthorizedError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class CredenciaisInvalidasError extends UnauthorizedError {
  constructor() {
    super("E-mail ou senha inválidos.", "CREDENCIAIS_INVALIDAS");
  }
}

export class SessaoInvalidaError extends UnauthorizedError {
  constructor() {
    super("Sessão inválida ou expirada.", "SESSAO_INVALIDA");
  }
}

export class MembroInativoError extends UnauthorizedError {
  constructor() {
    super("Este membro está inativo nesta empresa.", "MEMBRO_INATIVO");
  }
}

export class EmailEmUsoError extends ConflictError {
  constructor() {
    super(
      "Este e-mail já possui conta. Entre com a senha atual para criar outra empresa.",
      "EMAIL_EM_USO",
    );
  }
}

export class SenhaFracaError extends ValidationError {
  constructor() {
    super("A senha precisa ter ao menos 8 caracteres.", "SENHA_FRACA");
  }
}
