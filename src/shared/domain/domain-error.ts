/**
 * Erros de domínio — TypeScript puro, sem dependência de HTTP/Nest.
 * A camada de apresentação (DomainExceptionFilter) mapeia cada categoria
 * para o status HTTP adequado.
 */
export abstract class DomainError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, code = "VALIDATION") {
    super(message, code);
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string, code = "NOT_FOUND") {
    super(message, code);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code = "CONFLICT") {
    super(message, code);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string, code = "UNAUTHORIZED") {
    super(message, code);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string, code = "FORBIDDEN") {
    super(message, code);
  }
}
