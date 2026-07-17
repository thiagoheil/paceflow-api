/** Identidade global de login (um e-mail pode pertencer a N empresas). */
export class User {
  constructor(
    readonly id: string,
    readonly email: string,
    readonly senhaHash: string,
    readonly criadoEm: Date,
  ) {}
}
