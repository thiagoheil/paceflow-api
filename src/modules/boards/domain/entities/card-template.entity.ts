/** Template de card — pertence ao CLIENTE (reuso entre boards do cliente). */
export class CardTemplate {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    readonly clienteId: string,
    public nome: string,
    public icone: string | null,
    public tituloBase: string | null,
    public descricaoBase: string | null,
    public raiaId: string | null,
    public projetoId: string | null,
    public horasEstimadas: number | null,
    public labelIds: string[],
    readonly criadoEm: Date,
  ) {}
}
