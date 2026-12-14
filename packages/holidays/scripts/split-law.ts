/**
 * Source rows (joaopbini) often append the legal basis to the holiday name:
 * "São João (Lei nº 9.777/1967)", "Aniversário de X, segundo a Lei 168/2003",
 * "Dia de Y - Lei no 1.914 de …". The law belongs in `description`, not the
 * name. A law keyword only counts after a separator (",", ".", ";", " - ",
 * "("), so names like "Promulgação da Lei Orgânica" stay intact.
 */
const LAW_TAIL =
  /^(.*?)\s*(?:[,.;]|\s[-–—]|\()\s*(?:(?:segundo|de acordo com|conforme)\s+(?:a|o)\s+)?((?:Leis?|Decreto|Art\.|ei nº)\s.*)$/;

export function splitLaw(raw: string): { name: string; description?: string } {
  const m = LAW_TAIL.exec(raw.trim());
  if (!m || !m[1]) return { name: raw.trim() };
  const description = m[2]!
    .replace(/^ei nº/, "Lei nº") // source typo
    .replace(/,?\s*https?:\/\/\S+/g, "") // trailing links to law mirrors
    .replace(/[).\s]+$/, "")
    .trim();
  return { name: m[1].trim(), description };
}
