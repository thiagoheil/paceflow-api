import { ValidationError } from "../../../../shared/domain/domain-error";

/**
 * Horário padrão de atendimento do cliente.
 * dias: 0=dom … 6=sáb; inicio/fim em "HH:MM".
 */
export interface HorarioPadrao {
  dias: number[];
  inicio: string;
  fim: string;
}

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Regra pura: valida a estrutura dos horários padrão (lança ValidationError). */
export function validarHorariosPadrao(horarios: HorarioPadrao[]): void {
  for (const h of horarios) {
    if (!Array.isArray(h.dias) || h.dias.length === 0) {
      throw new ValidationError(
        "Cada horário padrão precisa de ao menos um dia da semana.",
        "HORARIO_SEM_DIAS",
      );
    }
    if (h.dias.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
      throw new ValidationError(
        "Dias do horário padrão devem ser inteiros entre 0 (domingo) e 6 (sábado).",
        "HORARIO_DIA_INVALIDO",
      );
    }
    if (!HORA_RE.test(h.inicio) || !HORA_RE.test(h.fim)) {
      throw new ValidationError(
        'Horários devem estar no formato "HH:MM" (00:00–23:59).',
        "HORARIO_FORMATO_INVALIDO",
      );
    }
    if (h.inicio >= h.fim) {
      throw new ValidationError(
        "O início do horário padrão deve ser anterior ao fim.",
        "HORARIO_INTERVALO_INVALIDO",
      );
    }
  }
}

/** Competência "YYYY-MM" de uma data (mês corrente das agregações de horas). */
export function competenciaDe(data: Date): string {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
}
