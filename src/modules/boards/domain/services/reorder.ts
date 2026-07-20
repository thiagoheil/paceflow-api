// ============================================================================
// Planejamento puro do "mover card": devolve as raias afetadas com os ids
// já na ordem final (0..n = índice do array). A persistência só aplica.
// ============================================================================

export interface MovePlan {
  /** raiaId → ids dos cards na ordem final (ordem = índice). */
  ordemPorRaia: Record<string, string[]>;
}

/**
 * Remove o card da raia de origem e insere na posição pedida da raia destino,
 * reindexando 0..n as duas raias (ou uma só, quando origem === destino).
 * `ordem` é clampada em [0, tamanho da raia destino].
 */
export function planMove(params: {
  cardId: string;
  raiaOrigemId: string;
  raiaDestinoId: string;
  /** ids da raia de origem na ordem atual (contém o card). */
  cardsOrigem: string[];
  /** ids da raia destino na ordem atual (ignorado quando origem === destino). */
  cardsDestino: string[];
  ordem: number;
}): MovePlan {
  const { cardId, raiaOrigemId, raiaDestinoId, ordem } = params;
  const origemSemCard = params.cardsOrigem.filter((id) => id !== cardId);

  if (raiaOrigemId === raiaDestinoId) {
    const destino = [...origemSemCard];
    destino.splice(clamp(ordem, destino.length), 0, cardId);
    return { ordemPorRaia: { [raiaDestinoId]: destino } };
  }

  const destino = params.cardsDestino.filter((id) => id !== cardId);
  destino.splice(clamp(ordem, destino.length), 0, cardId);
  return {
    ordemPorRaia: {
      [raiaOrigemId]: origemSemCard,
      [raiaDestinoId]: destino,
    },
  };
}

function clamp(valor: number, max: number): number {
  return Math.max(0, Math.min(valor, max));
}
