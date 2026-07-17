export type MemberStatus = "convidado" | "ativo" | "inativo";

/** Vínculo de uma identidade (User) com uma empresa. Entidade pura. */
export class Member {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public userId: string | undefined,
    public nome: string,
    public email: string,
    public cargoId: string,
    public status: MemberStatus,
    public ativo: boolean,
    readonly criadoEm: Date,
  ) {}

  static criarOwner(params: {
    id: string;
    empresaId: string;
    userId: string;
    nome: string;
    email: string;
    cargoId: string;
    agora: Date;
  }): Member {
    // Owner não passa pelo ciclo de convite: nasce ativo
    return new Member(
      params.id,
      params.empresaId,
      params.userId,
      params.nome.trim(),
      params.email,
      params.cargoId,
      "ativo",
      true,
      params.agora,
    );
  }

  get podeAutenticar(): boolean {
    return this.ativo && this.status !== "inativo";
  }
}
