import { ValidationError } from "../../../../shared/domain/domain-error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** E-mail normalizado (trim + lowercase). Inválido não constrói. */
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const normalized = raw.trim().toLowerCase();
    if (!EMAIL_RE.test(normalized)) {
      throw new ValidationError("E-mail inválido.", "EMAIL_INVALIDO");
    }
    return new Email(normalized);
  }
}
