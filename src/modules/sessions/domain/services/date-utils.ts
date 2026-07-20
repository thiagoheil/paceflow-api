/**
 * Utilidades puras de calendário sobre datas locais no formato YYYY-MM-DD.
 * Tudo em UTC para o resultado não depender do fuso do servidor.
 */

/** Soma `n` dias a uma data YYYY-MM-DD. */
export function addDaysYmd(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Segunda-feira (YYYY-MM-DD) da semana que contém a data. */
export function weekKey(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // 0 = segunda
  return addDaysYmd(ymd, -dow);
}

/** Competência (YYYY-MM) que contém a data. */
export function monthKey(ymd: string): string {
  return ymd.slice(0, 7);
}

/** Primeiro e último dia (inclusive) do mês da data. */
export function monthRange(ymd: string): { from: string; to: string } {
  const [y, m] = ymd.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, "0");
  return { from: `${ymd.slice(0, 7)}-01`, to: `${ymd.slice(0, 4)}-${mm}-${String(last).padStart(2, "0")}` };
}
