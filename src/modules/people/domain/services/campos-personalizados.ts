/**
 * Validação dos valores dos campos dinâmicos contra as definições da empresa
 * — domain service PURO (a regra vale para qualquer entrada: HTTP, import, seed).
 */
import { CampoValorInvalidoError } from "../errors/people.errors";
import { CampoPersonalizado, CamposPersonalizadosValores } from "../ports";

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Valida e normaliza os valores enviados:
 *  - chaves desconhecidas ou de campos inativos são rejeitadas;
 *  - obrigatórios precisam vir preenchidos (string não vazia / valor não nulo);
 *  - tipo de cada valor precisa bater com a definição (numero, data YYYY-MM-DD,
 *    selecao dentro das opções, booleano).
 * Devolve somente as chaves definidas (payload nunca grava lixo no JSON).
 */
export function validarCamposPersonalizados(
  definicoes: CampoPersonalizado[],
  valores: CamposPersonalizadosValores,
): CamposPersonalizadosValores {
  const ativas = definicoes.filter((d) => d.ativo);
  const porChave = new Map(ativas.map((d) => [d.chave, d]));

  for (const chave of Object.keys(valores)) {
    if (!porChave.has(chave)) {
      throw new CampoValorInvalidoError(`campo desconhecido "${chave}"`);
    }
  }

  const saida: CamposPersonalizadosValores = {};
  for (const def of ativas) {
    const valor = valores[def.chave];
    const vazio = valor === undefined || valor === null || valor === "";
    if (vazio) {
      if (def.obrigatorio) {
        throw new CampoValorInvalidoError(`"${def.rotulo}" é obrigatório`);
      }
      continue;
    }
    saida[def.chave] = validarValor(def, valor);
  }
  return saida;
}

function validarValor(def: CampoPersonalizado, valor: unknown): unknown {
  switch (def.tipo) {
    case "texto":
      if (typeof valor !== "string") {
        throw new CampoValorInvalidoError(`"${def.rotulo}" deve ser texto`);
      }
      return valor.trim();
    case "numero": {
      const n = typeof valor === "string" ? Number(valor) : valor;
      if (typeof n !== "number" || !Number.isFinite(n)) {
        throw new CampoValorInvalidoError(`"${def.rotulo}" deve ser numérico`);
      }
      return n;
    }
    case "data":
      if (typeof valor !== "string" || !RE_DATA.test(valor)) {
        throw new CampoValorInvalidoError(`"${def.rotulo}" deve ser uma data YYYY-MM-DD`);
      }
      return valor;
    case "selecao":
      if (typeof valor !== "string" || !def.opcoes.includes(valor)) {
        throw new CampoValorInvalidoError(
          `"${def.rotulo}" deve ser uma das opções: ${def.opcoes.join(", ")}`,
        );
      }
      return valor;
    case "booleano":
      if (typeof valor !== "boolean") {
        throw new CampoValorInvalidoError(`"${def.rotulo}" deve ser verdadeiro/falso`);
      }
      return valor;
  }
}

/** Slug estável da chave a partir do rótulo (ex.: "Data de Nascimento" → "data_de_nascimento"). */
export function chaveDeRotulo(rotulo: string): string {
  return rotulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}
