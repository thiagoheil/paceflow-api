export const CONVITE_VALIDADE_DIAS = 7;

const DIA_MS = 86_400_000;

/** Convite pendente de aceite — token único com validade de 7 dias. */
export class Convite {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    readonly memberId: string,
    readonly email: string,
    public token: string,
    public expiraEm: Date,
    public aceitoEm: Date | undefined,
    readonly criadoEm: Date,
  ) {}

  static criar(params: {
    id: string;
    empresaId: string;
    memberId: string;
    email: string;
    token: string;
    agora: Date;
  }): Convite {
    return new Convite(
      params.id,
      params.empresaId,
      params.memberId,
      params.email,
      params.token,
      new Date(params.agora.getTime() + CONVITE_VALIDADE_DIAS * DIA_MS),
      undefined,
      params.agora,
    );
  }

  estaExpirado(agora: Date): boolean {
    return agora.getTime() > this.expiraEm.getTime();
  }

  get foiAceito(): boolean {
    return this.aceitoEm !== undefined;
  }

  /** Reenvio: novo token e nova janela de validade. */
  regenerar(token: string, agora: Date) {
    this.token = token;
    this.expiraEm = new Date(agora.getTime() + CONVITE_VALIDADE_DIAS * DIA_MS);
    this.aceitoEm = undefined;
  }

  aceitar(agora: Date) {
    this.aceitoEm = agora;
  }
}
