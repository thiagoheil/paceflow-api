import { ValidationError } from "../../../../shared/domain/domain-error";

/**
 * Regras puras de capacidade semanal (LimiteHoras de membro).
 * Decisão de negócio: limite semanal humano razoável é 0–60h e a UI trabalha
 * em incrementos de meia hora — qualquer outro valor é erro de entrada.
 */

export const CAPACIDADE_MAXIMA_HORAS = 60;

export function validarHorasCapacidade(horas: number): void {
  if (!Number.isFinite(horas) || horas < 0) {
    throw new ValidationError("Horas de capacidade não podem ser negativas.", "CAPACIDADE_INVALIDA");
  }
  if (horas > CAPACIDADE_MAXIMA_HORAS) {
    throw new ValidationError(
      `Capacidade semanal máxima é de ${CAPACIDADE_MAXIMA_HORAS}h.`,
      "CAPACIDADE_ACIMA_DO_MAXIMO",
    );
  }
  if (Math.round(horas * 2) !== horas * 2) {
    throw new ValidationError(
      "Horas de capacidade devem estar em passos de 0,5h.",
      "CAPACIDADE_PASSO_INVALIDO",
    );
  }
}

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Normaliza uma data (YYYY-MM-DD) para a segunda-feira da mesma semana.
 * Os limites são versionados por semana e a chave canônica é a segunda.
 */
export function normalizarParaSegunda(data: string): string {
  if (!DATA_RE.test(data)) {
    throw new ValidationError("Data deve estar no formato YYYY-MM-DD.", "DATA_INVALIDA");
  }
  const d = new Date(`${data}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) {
    throw new ValidationError("Data inválida.", "DATA_INVALIDA");
  }
  const diasDesdeSegunda = (d.getUTCDay() + 6) % 7; // 0=seg ... 6=dom
  d.setUTCDate(d.getUTCDate() - diasDesdeSegunda);
  return d.toISOString().slice(0, 10);
}

const COMPETENCIA_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function validarCompetencia(competencia: string): void {
  if (!COMPETENCIA_RE.test(competencia)) {
    throw new ValidationError("Competência deve estar no formato YYYY-MM.", "COMPETENCIA_INVALIDA");
  }
}

/** Horas liberadas devem ser positivas e em passos de 0,5h. */
export function validarHorasLiberacao(horas: number): void {
  if (!Number.isFinite(horas) || horas <= 0) {
    throw new ValidationError("Horas liberadas devem ser maiores que zero.", "LIBERACAO_INVALIDA");
  }
  if (Math.round(horas * 2) !== horas * 2) {
    throw new ValidationError(
      "Horas liberadas devem estar em passos de 0,5h.",
      "LIBERACAO_PASSO_INVALIDO",
    );
  }
}
