import { ModulosInvalidosError } from "../errors/roles.errors";
import { CargoModulos, EscopoDados, ModuloAcesso } from "./permissions";

const ESCOPOS: readonly EscopoDados[] = ["todos", "proprio", "times", "usuarios"];

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

/**
 * Valida e normaliza o JSON de módulos vindo do cliente para `CargoModulos`.
 * Regra de negócio pura: o shape de cada módulo é
 * `{ ver: boolean, acoes: string[], escopo: todos|proprio|times|usuarios, timeIds?, membroIds? }`.
 */
export function parseCargoModulos(input: unknown): CargoModulos {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new ModulosInvalidosError("esperado um objeto { [modulo]: acesso }.");
  }

  const out: CargoModulos = {};
  for (const [modulo, raw] of Object.entries(input)) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new ModulosInvalidosError(`o módulo "${modulo}" deve ser um objeto.`);
    }
    const acesso = raw as Record<string, unknown>;

    if (typeof acesso.ver !== "boolean") {
      throw new ModulosInvalidosError(`"${modulo}.ver" deve ser boolean.`);
    }
    if (!isStringArray(acesso.acoes)) {
      throw new ModulosInvalidosError(`"${modulo}.acoes" deve ser uma lista de strings.`);
    }
    if (
      typeof acesso.escopo !== "string" ||
      !ESCOPOS.includes(acesso.escopo as EscopoDados)
    ) {
      throw new ModulosInvalidosError(
        `"${modulo}.escopo" deve ser um de: ${ESCOPOS.join(", ")}.`,
      );
    }
    if (acesso.timeIds !== undefined && !isStringArray(acesso.timeIds)) {
      throw new ModulosInvalidosError(`"${modulo}.timeIds" deve ser uma lista de strings.`);
    }
    if (acesso.membroIds !== undefined && !isStringArray(acesso.membroIds)) {
      throw new ModulosInvalidosError(`"${modulo}.membroIds" deve ser uma lista de strings.`);
    }

    const normalizado: ModuloAcesso = {
      ver: acesso.ver,
      acoes: acesso.acoes,
      escopo: acesso.escopo as EscopoDados,
    };
    if (acesso.timeIds !== undefined) normalizado.timeIds = acesso.timeIds;
    if (acesso.membroIds !== undefined) normalizado.membroIds = acesso.membroIds;
    out[modulo] = normalizado;
  }
  return out;
}
