export type AssinaturaStatus = "trial" | "ativa" | "inadimplente" | "cancelada";

/** Tenant. Entidade pura — sem decorators de Nest/Prisma. */
export class Empresa {
  constructor(
    readonly id: string,
    public nome: string,
    public cnpj: string | undefined,
    public planoId: string,
    public status: AssinaturaStatus,
    public trialFim: Date | undefined,
    public ownerId: string | undefined,
    readonly criadoEm: Date,
  ) {}

  /** Empresa nova entra no plano free com 14 dias de trial. */
  static criar(params: { id: string; nome: string; cnpj?: string; agora: Date }): Empresa {
    const trialFim = new Date(params.agora.getTime() + 14 * 86_400_000);
    return new Empresa(
      params.id,
      params.nome.trim(),
      params.cnpj?.trim() || undefined,
      "free",
      "trial",
      trialFim,
      undefined,
      params.agora,
    );
  }

  definirOwner(memberId: string) {
    this.ownerId = memberId;
  }
}
