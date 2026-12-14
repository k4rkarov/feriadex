/**
 * Build-time importer for municipalities: city names (IBGE) + municipal
 * holidays (joaopbini), merged into ONE record per city, one file per UF.
 *
 *   node --experimental-strip-types packages/holidays/scripts/import-cities-municipal.ts
 *
 * (Node ≥ 22.6. Behind a TLS-inspecting proxy add --use-system-ca. Set
 * OUT_DIR to write elsewhere, e.g. to diff a re-run. Runs monthly in CI:
 * .github/workflows/holidays-refresh.yml opens a PR when the data changes.)
 *
 * - Cities: IBGE localidades API per UF → { ibge, name }. Authoritative, and
 *   the IBGE id is the key joaopbini uses for municipal holidays.
 * - Municipal: joaopbini per-year JSON, grouped by UF and keyed by ibge code.
 *   Names are often generic ("Feriado Municipal") — enrich over time by
 *   hand-editing the generated JSON directly (see docs/BACKLOG.md D8).
 *
 * Holidays are stored as `{ month, day, name, description? }` (no year — municipal
 * holidays recur every year) and deduped across the fetched years: if a
 * given city+month/day carries two different names across years, the
 * generic "Feriado Municipal" loses to whichever real name is present.
 *
 * The legal basis goes in `description`, never in the name: source names
 * like "São João (Lei nº 9.777/1967)" are split by `splitLaw`.
 *
 * A small set of hand-curated cities (verified against official sources) is
 * applied at generation time so it survives a full re-run — see CURATED
 * below. A curated city's list REPLACES the source rows for that city.
 *
 * Output (per-UF, one combined file, replaces the old separate cities/*.json):
 *   src/br/data/{UF}.json → { [ibge]: { name, holidays: [{month,day,name}] } }
 *
 * Data lives under src/br/ (not a shared top-level src/data/) so each
 * country's adapter owns its data — a future src/us/data/ etc. sits
 * alongside without collisions or a shared dumping ground.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { splitLaw } from "./split-law.ts";

const IBGE = "https://servicodados.ibge.gov.br/api/v1/localidades/estados";
const JOAO =
  "https://raw.githubusercontent.com/joaopbini/feriados-brasil/master/dados/feriados/municipal/json";
// A rolling window: two past years (the source fills them in best) through
// next year. Years the source doesn't publish yet are skipped.
const THIS_YEAR = new Date().getUTCFullYear();
const YEARS = [THIS_YEAR - 2, THIS_YEAR - 1, THIS_YEAR, THIS_YEAR + 1];
const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
];

const GENERIC = "Feriado Municipal";

// OUT_DIR overrides the destination (e.g. to diff a re-run against the repo).
const OUT = process.env.OUT_DIR ?? join(import.meta.dirname, "..", "src", "br", "data");

interface IbgeMun { id: number; nome: string }
interface JoaoRow { data: string; nome: string; uf: string; codigo_ibge: number | null }
/** Fixed `{month, day}` or Easter-relative `{easter}` (days from Easter Sunday). */
type HolidayRow = { name: string; description?: string } & (
  | { month: number; day: number }
  | { easter: number }
);
interface CityRecord { name: string; holidays: HolidayRow[] }

/**
 * Hand-verified municipal holidays, with their legal basis. Each list is the
 * city's complete set of fixed-date municipal holidays (national/estadual
 * excluded) and replaces whatever the open dataset has for that city.
 */
const TJRJ = "Consta na relação de feriados do TJRJ; lei municipal não localizada";
const CURATED: Record<number, HolidayRow[]> = {
  // Recife — Lei nº 9.777/1967 (Prefeitura do Recife, "Feriados Municipais").
  2611606: [
    { month: 6, day: 24, name: "São João", description: "Lei nº 9.777/1967" },
    { month: 7, day: 16, name: "Nossa Senhora do Carmo (Padroeira)", description: "Lei nº 9.777/1967" },
    { month: 12, day: 8, name: "N. Sra. da Conceição", description: "Lei nº 9.777/1967" },
    { easter: -2, name: "Sexta-feira Santa", description: "Lei nº 9.777/1967" },
  ],
  // Rio de Janeiro — Lei nº 5.146/2010 consolidates the city calendar.
  3304557: [
    { month: 1, day: 20, name: "Dia de São Sebastião (Padroeiro)", description: "Lei nº 5.146/2010" },
  ],
  // São Paulo — Lei nº 14.485/2007 consolidates the city holidays.
  3550308: [
    { month: 1, day: 25, name: "Aniversário de São Paulo", description: "Lei nº 14.485/2007" },
    { month: 11, day: 2, name: "Finados", description: "Lei nº 14.485/2007" },
    {
      month: 11,
      day: 20,
      name: "Dia da Consciência Negra",
      description: "Lei nº 13.707/2004, consolidada na Lei nº 14.485/2007",
    },
    { easter: -2, name: "Sexta-feira Santa", description: "Lei nº 14.485/2007" },
    { easter: 60, name: "Corpus Christi", description: "Lei nº 14.485/2007" },
  ],
  // Campos dos Goytacazes — no municipal law found; dates from the TJRJ
  // holiday table. Mar 28 (elevation to city) is only a commemoration in the
  // Lei Orgânica, not a holiday.
  3301009: [
    { month: 1, day: 15, name: "Santo Amaro", description: TJRJ },
    { month: 8, day: 6, name: "Santíssimo Salvador (Padroeiro)", description: TJRJ },
  ],

  // Other RJ municipalities (hand-entered, strictly municipal dates; legal
  // basis not yet sourced).
  3304151: [
    { month: 1, day: 4, name: "Emancipação de Quissamã" },
    { month: 2, day: 17, name: "N. Sra. do Desterro (Padroeira)" },
    { month: 6, day: 12, name: "Dia do Plebiscito de 1988 (separação de Macaé)" },
  ], // Quissamã
  3303401: [
    { month: 4, day: 23, name: "Feriado Municipal" },
    { month: 5, day: 16, name: "Feriado Municipal" },
    { month: 5, day: 18, name: "Fundação de Nova Friburgo" },
    { month: 6, day: 24, name: "São João (Padroeiro)" },
  ], // Nova Friburgo
  3300704: [
    { month: 8, day: 15, name: "Nossa Senhora da Assunção (Padroeira)" },
    { month: 11, day: 13, name: "Fundação de Cabo Frio (Aniversário)" },
  ], // Cabo Frio
  3303906: [
    { month: 3, day: 16, name: "Fundação de Petrópolis" },
    { month: 6, day: 29, name: "Chegada dos Colonos Alemães" },
    { month: 10, day: 19, name: "São Pedro de Alcântara (Padroeiro)" },
  ], // Petrópolis
  3305802: [
    { month: 6, day: 13, name: "Dia de Santo Antônio" },
    { month: 7, day: 6, name: "Aniversário de Teresópolis" },
    { month: 10, day: 15, name: "Santa Teresa" },
  ], // Teresópolis
};

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": "Feriadex-build" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return (await res.json()) as T;
}

/** Add one (month, day, name) row, keeping the more specific name on conflict. */
function addRow(bucket: Map<string, string>, month: number, day: number, name: string): void {
  const key = `${month}-${day}`;
  const existing = bucket.get(key);
  if (existing === undefined || existing === GENERIC) bucket.set(key, name);
}

/** Source rows → holiday rows, with any law in the name moved to `description`. */
function toRows(bucket: Map<string, string>): HolidayRow[] {
  return [...bucket].map(([key, raw]): HolidayRow => {
    const { name, description } = splitLaw(raw);
    const extra = description ? { description } : {};
    if (key.startsWith("e")) return { easter: Number(key.slice(1)), name, ...extra };
    const [month, day] = key.split("-").map(Number) as [number, number];
    return { month, day, name, ...extra };
  });
}

/** Fixed dates by month/day, then movable ones by Easter offset. */
const rowOrder = (r: HolidayRow): number => ("easter" in r ? 10_000 + r.easter : r.month * 100 + r.day);

// Movable feasts (date shifts every year via Easter) that some cities list
// as municipal holidays (e.g. Corpus Christi by municipal law). Stored as an
// Easter offset computed from the source date, so they land on the right
// day in every year — never as a fixed {month, day}.
const MOVABLE_FEAST = /sexta.?feira (santa|da paix[ãa]o)|paix[ãa]o de cristo|corpus christi|corpo de deus|carnaval|quarta.?feira de cinzas|p[áa]scoa/i;

/**
 * Valid Easter offsets per feast — a source row whose date doesn't match its
 * name (data-entry error in one year) is dropped instead of encoded wrong.
 */
const FEAST_OFFSETS: [RegExp, number[]][] = [
  [/quarta.?feira de cinzas/i, [-46]],
  [/carnaval/i, [-48, -47]],
  [/sexta.?feira (santa|da paix[ãa]o)|paix[ãa]o de cristo/i, [-2]],
  [/corpus christi|corpo de deus/i, [60]],
  [/p[áa]scoa/i, [0, 1]],
];

const validOffset = (name: string, offset: number): boolean =>
  FEAST_OFFSETS.find(([re]) => re.test(name))?.[1].includes(offset) ?? false;

/** Easter Sunday (Gregorian, anonymous algorithm) as a UTC ms timestamp. */
function easterUTC(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

// Raw joaopbini rows, grouped by UF then IBGE code then key -> name. Key is
// "month-day" for fixed dates, "e<offset>" for Easter-relative ones.
const rowsByUf: Record<string, Record<number, Map<string, string>>> = {};
let movable = 0;
let badMovable = 0;
for (const year of YEARS) {
  let rows: JoaoRow[] = [];
  try {
    rows = await getJSON<JoaoRow[]>(`${JOAO}/${year}.json`);
  } catch (e) {
    console.warn(`skip municipal ${year}: ${(e as Error).message}`);
    continue;
  }
  for (const r of rows) {
    if (!r.codigo_ibge || !r.uf || !r.data) continue;
    const [d, m] = r.data.split("/"); // DD/MM/YYYY
    const month = Number(m);
    const day = Number(d);
    const perUf = (rowsByUf[r.uf] ??= {});
    const bucket = (perUf[r.codigo_ibge] ??= new Map());
    if (MOVABLE_FEAST.test(r.nome)) {
      const offset = Math.round((Date.UTC(year, month - 1, day) - easterUTC(year)) / 86_400_000);
      if (!validOffset(r.nome, offset)) {
        badMovable++;
        continue;
      }
      if (!bucket.has(`e${offset}`)) movable++;
      bucket.set(`e${offset}`, r.nome);
      continue;
    }
    addRow(bucket, month, day, r.nome);
  }
}
console.log(`Kept ${movable} movable-feast rows as Easter offsets; dropped ${badMovable} with a date that doesn't match the feast.`);

await mkdir(OUT, { recursive: true });

let totalCities = 0;
let totalWithHolidays = 0;
for (const uf of UFS) {
  const muns = await getJSON<IbgeMun[]>(`${IBGE}/${uf}/municipios`);
  const perUf = rowsByUf[uf] ?? {};

  const out: Record<string, CityRecord> = {};
  for (const m of muns) {
    const bucket = perUf[m.id];
    // A curated city replaces the source rows entirely.
    const holidays: HolidayRow[] = CURATED[m.id]
      ? CURATED[m.id]!.map((h) => ({ ...h }))
      : toRows(bucket ?? new Map());
    holidays.sort((a, b) => rowOrder(a) - rowOrder(b));
    out[String(m.id)] = { name: m.nome, holidays };
    totalCities++;
    if (holidays.length) totalWithHolidays++;
  }

  await writeFile(join(OUT, `${uf}.json`), JSON.stringify(out));
  console.log(
    `${uf}: ${muns.length} cidades, ${Object.values(out).filter((c) => c.holidays.length).length} com feriado municipal`,
  );
}
console.log(`Done. ${totalCities} cidades, ${totalWithHolidays} com feriado municipal.`);
