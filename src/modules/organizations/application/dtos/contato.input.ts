/** Input de aplicação para contato (≠ DTO HTTP). */
export interface ContatoInput {
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}
