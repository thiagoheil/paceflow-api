import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../../../../shared/domain/domain-error";

export class MembroNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Membro não encontrado.", "MEMBRO_NAO_ENCONTRADO");
  }
}

export class EmailJaNaEmpresaError extends ConflictError {
  constructor() {
    super("Já existe um membro com este e-mail nesta empresa.", "EMAIL_JA_NA_EMPRESA");
  }
}

export class LimitePlanoError extends ConflictError {
  constructor(maxUsuarios: number) {
    super(
      `Limite de usuários do plano atingido (${maxUsuarios}). Faça upgrade para adicionar mais membros.`,
      "LIMITE_PLANO",
    );
  }
}

export class ConviteNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Convite não encontrado.", "CONVITE_NAO_ENCONTRADO");
  }
}

export class ConviteExpiradoError extends ConflictError {
  constructor() {
    super("Este convite expirou. Peça um reenvio ao administrador.", "CONVITE_EXPIRADO");
  }
}

export class ConviteJaAceitoError extends ConflictError {
  constructor() {
    super("Este convite já foi aceito.", "CONVITE_JA_ACEITO");
  }
}

export class SenhaFracaError extends ValidationError {
  constructor() {
    super("A senha precisa ter ao menos 8 caracteres.", "SENHA_FRACA");
  }
}

export class SenhaNaoConfereError extends UnauthorizedError {
  constructor() {
    super(
      "Este e-mail já possui conta no Pace Flow — informe a senha atual para vincular.",
      "SENHA_NAO_CONFERE",
    );
  }
}

export class OwnerNaoExcluivelError extends ConflictError {
  constructor() {
    super("O owner da empresa não pode ser excluído.", "OWNER_NAO_EXCLUIVEL");
  }
}

export class TimeNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Time não encontrado.", "TIME_NAO_ENCONTRADO");
  }
}

export class LiberacaoNaoEncontradaError extends NotFoundError {
  constructor() {
    super("Liberação de horas não encontrada.", "LIBERACAO_NAO_ENCONTRADA");
  }
}
