/**
 * REGRAS FINANCEIRAS CANÔNICAS — domain services PUROS (sem Nest/Prisma/HTTP).
 * Porte fiel de `honeycomb-hub/src/lib/financas.ts` + `financeApi.profitability`.
 *
 *  - RECEITA: o valor/hora do PROJETO sobrescreve o do CLIENTE (projeto > cliente > 0).
 *  - CUSTO: contrato horista = horas × custoHora; contrato FIXO = rateio do
 *    valorMensal proporcional aos minutos trabalhados pelo membro no mês da sessão.
 *  - MARGEM: receita − custo − despesas (despesas sempre entram na margem).
 *  - Despesas SEM cliente entram na linha "Geral (sem cliente)" para não sumirem.
 *
 * Este arquivo é a FONTE ÚNICA das regras: o módulo `reports` importa daqui
 * (import cross-módulo permitido por ser domínio puro compartilhado — decisão
 * documentada; alternativa seria duplicar regra, o que é pior).
 */

// ------------------------------ Tipos de leitura -----------------------------
// Projeções mínimas (não são entidades Prisma): cada módulo/adapter converte
// suas linhas para estes formatos antes de chamar os serviços.

export interface SessaoFin {
  id: string;
  clienteId: string;
  projetoId?: string;
  responsavelId: string;
  /** YYYY-MM-DD (dia local do registro) */
  data: string;
  /** minutos */
  duracao: number;
  status?: string;
}

export interface ClienteFin {
  id: string;
  nome: string;
  cor?: string;
  valorHora?: number;
  metaMensal?: number;
  status?: string;
}

export interface ProjetoFin {
  id: string;
  clienteId: string;
  nome: string;
  valorHora?: number;
}

export type ContratoTipoFin = "horista" | "fixo";

export interface MembroFin {
  id: string;
  nome: string;
  custoHora: number;
  contratoTipo: ContratoTipoFin;
  contratoValorMensal?: number;
}

export interface DespesaFin {
  clienteId?: string;
  valor: number;
  /** YYYY-MM-DD */
  data: string;
}

// ------------------------------ Regras canônicas ----------------------------

/** Competência (YYYY-MM) da sessão. */
export const mesDaSessao = (s: SessaoFin): string => s.data.slice(0, 7);

/** Valor/hora efetivo de uma sessão (projeto > cliente > 0). */
export function valorHoraSessao(
  s: SessaoFin,
  clientes: ClienteFin[],
  projetos: ProjetoFin[],
): number {
  const proj = s.projetoId ? projetos.find((p) => p.id === s.projetoId) : undefined;
  if (proj?.valorHora) return proj.valorHora;
  return clientes.find((c) => c.id === s.clienteId)?.valorHora ?? 0;
}

/** Receita de uma sessão = horas × valor/hora efetivo. */
export function receitaSessao(
  s: SessaoFin,
  clientes: ClienteFin[],
  projetos: ProjetoFin[],
): number {
  return (s.duracao / 60) * valorHoraSessao(s, clientes, projetos);
}

/**
 * Minutos trabalhados por membro em cada mês (chave `membroId::YYYY-MM`).
 * Deve ser calculado sobre TODAS as sessões (não as filtradas), pois é o
 * denominador do rateio do contrato fixo.
 */
export function minutosPorMembroMes(sessoes: SessaoFin[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessoes) {
    if (!s.responsavelId) continue;
    const k = `${s.responsavelId}::${mesDaSessao(s)}`;
    map.set(k, (map.get(k) ?? 0) + s.duracao);
  }
  return map;
}

/**
 * Custo de uma sessão conforme o contrato do responsável.
 * `minutosBase` vem de `minutosPorMembroMes` sobre todas as sessões.
 */
export function custoSessao(
  s: SessaoFin,
  membros: MembroFin[],
  minutosBase: Map<string, number>,
): number {
  const membro = membros.find((m) => m.id === s.responsavelId);
  if (!membro) return 0;
  if (membro.contratoTipo === "fixo") {
    const totMin = minutosBase.get(`${membro.id}::${mesDaSessao(s)}`) ?? 0;
    if (totMin <= 0) return 0;
    // rateia o valor fixo mensal proporcional aos minutos da sessão no mês
    return (membro.contratoValorMensal ?? 0) * (s.duracao / totMin);
  }
  return (s.duracao / 60) * (membro.custoHora ?? 0);
}

// ------------------------------ Rentabilidade -------------------------------

export interface ProfitabilityRow {
  clienteId: string;
  clienteNome: string;
  horas: number;
  receita: number;
  custo: number;
  despesas: number;
  margem: number;
  margemPct: number;
}

/**
 * Rentabilidade do mês por cliente (porte de `financeApi.profitability`):
 * uma linha por cliente cadastrado + linha "Geral (sem cliente)" com as
 * despesas do mês sem clienteId (quando existirem).
 *
 * `sessoesDoMes` deve conter TODAS as sessões da empresa no mês (todos os
 * clientes/membros) — é dela que sai o denominador do rateio do contrato fixo.
 */
export function computeProfitability(params: {
  clientes: ClienteFin[];
  projetos: ProjetoFin[];
  membros: MembroFin[];
  sessoesDoMes: SessaoFin[];
  despesasDoMes: DespesaFin[];
}): ProfitabilityRow[] {
  const { clientes, projetos, membros, sessoesDoMes, despesasDoMes } = params;
  const minutosBase = minutosPorMembroMes(sessoesDoMes);

  const rows: ProfitabilityRow[] = clientes.map((c) => {
    const sessoesCliente = sessoesDoMes.filter((s) => s.clienteId === c.id);
    const horas = sessoesCliente.reduce((a, s) => a + s.duracao, 0) / 60;
    const receita = sessoesCliente.reduce((a, s) => a + receitaSessao(s, clientes, projetos), 0);
    const custo = sessoesCliente.reduce((a, s) => a + custoSessao(s, membros, minutosBase), 0);
    const despesas = despesasDoMes
      .filter((e) => e.clienteId === c.id)
      .reduce((a, e) => a + e.valor, 0);
    const margem = receita - custo - despesas;
    const margemPct = receita > 0 ? (margem / receita) * 100 : 0;
    return { clienteId: c.id, clienteNome: c.nome, horas, receita, custo, despesas, margem, margemPct };
  });

  // Despesas gerais (sem cliente) entram como linha própria para não sumirem do total
  const despesasGerais = despesasDoMes
    .filter((e) => !e.clienteId)
    .reduce((a, e) => a + e.valor, 0);
  if (despesasGerais > 0) {
    rows.push({
      clienteId: "",
      clienteNome: "Geral (sem cliente)",
      horas: 0,
      receita: 0,
      custo: 0,
      despesas: despesasGerais,
      margem: -despesasGerais,
      margemPct: 0,
    });
  }
  return rows;
}
