import { Sessao, TimesheetStatus } from "../../domain/entities/sessao.entity";

/** Output de aplicação (≠ DTO HTTP): datas serializadas em ISO. */
export interface SessaoOutput {
  id: string;
  clienteId: string;
  projetoId: string | null;
  cardId: string | null;
  responsavelId: string;
  data: string;
  inicio: string;
  fim: string;
  duracao: number;
  descricao: string | null;
  tags: string[];
  status: TimesheetStatus;
  criadoEm: string;
}

export function toSessaoOutput(s: Sessao): SessaoOutput {
  return {
    id: s.id,
    clienteId: s.clienteId,
    projetoId: s.projetoId ?? null,
    cardId: s.cardId ?? null,
    responsavelId: s.responsavelId,
    data: s.data,
    inicio: s.inicio.toISOString(),
    fim: s.fim.toISOString(),
    duracao: s.duracao,
    descricao: s.descricao ?? null,
    tags: s.tags,
    status: s.status,
    criadoEm: s.criadoEm.toISOString(),
  };
}

export interface TimesheetWeekOutput {
  membroId: string;
  semanaInicio: string;
  sessoes: SessaoOutput[];
  totalMin: number;
  status: TimesheetStatus;
}
