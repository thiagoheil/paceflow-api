/** Time (equipe interna) — agrupamento de membros com líder opcional. */
export class Time {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public nome: string,
    public cor: string,
    public liderId: string | undefined,
    readonly criadoEm: Date,
  ) {}

  static criar(params: {
    id: string;
    empresaId: string;
    nome: string;
    cor?: string;
    liderId?: string;
    agora: Date;
  }): Time {
    return new Time(
      params.id,
      params.empresaId,
      params.nome.trim(),
      params.cor ?? "#f59e0b",
      params.liderId,
      params.agora,
    );
  }
}
