// ============================================================================
// Trilha de atividade do card — GERADA NO DOMÍNIO.
// diffCard compara dois retratos do card (antes/depois) e devolve as ações
// em pt-BR, prontas para persistir como CardActivity. Função pura.
// ============================================================================

/** Retrato do card para diff: ids + nomes de exibição já resolvidos. */
export interface CardDiffSnapshot {
  titulo: string;
  descricao: string | null;
  raiaId: string;
  raiaNome: string;
  responsavelId: string | null;
  responsavelNome: string | null;
  horasEstimadas: number | null;
  dataInicio: Date | null;
  dataEntrega: Date | null;
  milestoneId: string | null;
  milestoneNome: string | null;
  projetoId: string | null;
  projetoNome: string | null;
  labels: Array<{ id: string; nome: string }>;
}

/** 2.5 → "2,5h"; 8 → "8h" (pt-BR). */
export function formatHoras(horas: number): string {
  return `${String(horas).replace(".", ",")}h`;
}

function mesmaData(a: Date | null, b: Date | null): boolean {
  if (a === null || b === null) return a === b;
  return a.getTime() === b.getTime();
}

/**
 * Devolve as ações em pt-BR de todas as mutações entre prev e next, em ordem
 * estável: raia, título, descrição, responsável, estimativa, datas, marco,
 * projeto e labels (uma ação por label adicionada/removida).
 */
export function diffCard(prev: CardDiffSnapshot, next: CardDiffSnapshot): string[] {
  const acoes: string[] = [];

  if (prev.raiaId !== next.raiaId) {
    acoes.push(`moveu de "${prev.raiaNome}" para "${next.raiaNome}"`);
  }

  if (prev.titulo !== next.titulo) acoes.push("alterou o título");
  if ((prev.descricao ?? null) !== (next.descricao ?? null)) acoes.push("editou a descrição");

  if (prev.responsavelId !== next.responsavelId) {
    if (prev.responsavelId === null) {
      acoes.push(`atribuiu o responsável ${next.responsavelNome ?? "—"}`);
    } else if (next.responsavelId === null) {
      acoes.push("removeu o responsável");
    } else {
      acoes.push(`alterou o responsável para ${next.responsavelNome ?? "—"}`);
    }
  }

  if ((prev.horasEstimadas ?? null) !== (next.horasEstimadas ?? null)) {
    if (next.horasEstimadas === null) acoes.push("removeu a estimativa");
    else if (prev.horasEstimadas === null) {
      acoes.push(`definiu estimativa de ${formatHoras(next.horasEstimadas)}`);
    } else {
      acoes.push(`alterou a estimativa para ${formatHoras(next.horasEstimadas)}`);
    }
  }

  if (!mesmaData(prev.dataInicio, next.dataInicio)) acoes.push("alterou a data de início");
  if (!mesmaData(prev.dataEntrega, next.dataEntrega)) acoes.push("alterou a data de entrega");

  if (prev.milestoneId !== next.milestoneId) {
    if (next.milestoneId === null) acoes.push("removeu do marco");
    else if (prev.milestoneId === null) {
      acoes.push(`vinculou ao marco "${next.milestoneNome ?? "—"}"`);
    } else {
      acoes.push(`alterou o marco para "${next.milestoneNome ?? "—"}"`);
    }
  }

  if (prev.projetoId !== next.projetoId) {
    if (next.projetoId === null) acoes.push("removeu o projeto");
    else if (prev.projetoId === null) {
      acoes.push(`definiu o projeto "${next.projetoNome ?? "—"}"`);
    } else {
      acoes.push(`alterou o projeto para "${next.projetoNome ?? "—"}"`);
    }
  }

  const prevIds = new Set(prev.labels.map((l) => l.id));
  const nextIds = new Set(next.labels.map((l) => l.id));
  for (const label of next.labels) {
    if (!prevIds.has(label.id)) acoes.push(`adicionou a label "${label.nome}"`);
  }
  for (const label of prev.labels) {
    if (!nextIds.has(label.id)) acoes.push(`removeu a label "${label.nome}"`);
  }

  return acoes;
}
