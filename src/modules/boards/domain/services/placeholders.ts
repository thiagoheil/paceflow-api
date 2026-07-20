/**
 * Detecta placeholders {{campo}} nos textos-base de um template de card.
 * Função pura; devolve os campos únicos na ordem em que aparecem.
 */
const PLACEHOLDER_REGEX = /\{\{\s*([\w.]+)\s*\}\}/g;

export function extractPlaceholders(...textos: Array<string | null | undefined>): string[] {
  const encontrados: string[] = [];
  for (const texto of textos) {
    if (!texto) continue;
    for (const match of texto.matchAll(PLACEHOLDER_REGEX)) {
      const campo = match[1];
      if (!encontrados.includes(campo)) encontrados.push(campo);
    }
  }
  return encontrados;
}
