import { PeriodoInvalidoError, SessaoFaturadaError } from "../errors/sessions.errors";

export type TimesheetStatus = "rascunho" | "fechada" | "aprovada" | "faturada";

/** Time entry. O timesheet é a agregação de sessões por membro+semana. */
export class Sessao {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public clienteId: string,
    public projetoId: string | undefined,
    public cardId: string | undefined,
    public responsavelId: string,
    /** Dia local do registro (YYYY-MM-DD) — chave de semana/competência */
    public data: string,
    public inicio: Date,
    public fim: Date,
    /** Minutos — SEMPRE derivado de inicio/fim pelo domínio */
    public duracao: number,
    public descricao: string | undefined,
    public tags: string[],
    public status: TimesheetStatus,
    readonly criadoEm: Date,
  ) {}

  /** duracao = max(1, round((fim − inicio) / 60000)); exige fim > inicio. */
  static calcularDuracao(inicio: Date, fim: Date): number {
    if (fim.getTime() <= inicio.getTime()) throw new PeriodoInvalidoError();
    return Math.max(1, Math.round((fim.getTime() - inicio.getTime()) / 60000));
  }

  static criar(params: {
    id: string;
    empresaId: string;
    clienteId: string;
    projetoId?: string;
    cardId?: string;
    responsavelId: string;
    data: string;
    inicio: Date;
    fim: Date;
    descricao?: string;
    tags?: string[];
    agora: Date;
  }): Sessao {
    return new Sessao(
      params.id,
      params.empresaId,
      params.clienteId,
      params.projetoId,
      params.cardId,
      params.responsavelId,
      params.data,
      params.inicio,
      params.fim,
      Sessao.calcularDuracao(params.inicio, params.fim),
      params.descricao?.trim() || undefined,
      params.tags ?? [],
      "rascunho",
      params.agora,
    );
  }

  get faturada(): boolean {
    return this.status === "faturada";
  }

  /** Aplica alterações recalculando a duração. Sessão faturada é imutável. */
  atualizar(campos: {
    clienteId?: string;
    projetoId?: string | null;
    cardId?: string | null;
    data?: string;
    inicio?: Date;
    fim?: Date;
    descricao?: string | null;
    tags?: string[];
  }): void {
    if (this.faturada) throw new SessaoFaturadaError();
    if (campos.clienteId !== undefined) this.clienteId = campos.clienteId;
    if (campos.projetoId !== undefined) this.projetoId = campos.projetoId ?? undefined;
    if (campos.cardId !== undefined) this.cardId = campos.cardId ?? undefined;
    if (campos.data !== undefined) this.data = campos.data;
    if (campos.inicio !== undefined) this.inicio = campos.inicio;
    if (campos.fim !== undefined) this.fim = campos.fim;
    if (campos.descricao !== undefined) this.descricao = campos.descricao?.trim() || undefined;
    if (campos.tags !== undefined) this.tags = campos.tags;
    this.duracao = Sessao.calcularDuracao(this.inicio, this.fim);
  }
}
