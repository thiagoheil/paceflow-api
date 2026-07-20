// ============================================================================
// Card do kanban — entidade pura. O vínculo com projeto é FK e OBRIGATÓRIO
// na criação (regra de produto); labels são ids do próprio board.
// ============================================================================

export class Card {
  constructor(
    readonly id: string,
    readonly boardId: string,
    public raiaId: string,
    public titulo: string,
    public descricao: string | null,
    public ordem: number,
    public horasEstimadas: number | null,
    public dataInicio: Date | null,
    public dataEntrega: Date | null,
    public projetoId: string | null,
    public milestoneId: string | null,
    public responsavelId: string | null,
    public labelIds: string[],
    readonly criadoEm: Date,
  ) {}
}

export interface ChecklistItemInput {
  texto: string;
  concluido: boolean;
  ordem: number;
}

export interface NewActivity {
  autorId: string;
  acao: string;
}
