import { addDays, dayOfWeek, easterSunday, type Holiday } from "@feriadex/core";

const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * State (estadual) holidays, computed from a curated rule table with each
 * date's establishing law/constitutional provision cited (researched
 * 2026-07-13 — see docs/KNOWLEDGE_GAPS.md G-H5 for sourcing notes and
 * confidence levels). All dates are fixed civil dates — rule-based →
 * valid for ANY year, no dataset year cap.
 *
 * States with no state holiday (MT) are empty (national calendar only); PR's
 * 19/12 is a public-office day off only (servants-only).
 * Rules: fixed dates, Easter-relative (ES N. Sra. da Penha, RJ/GO Carnaval),
 * and "observed on the following Sunday" (SC). Servants-only holidays (GO's
 * civil-servant statute) are emitted as optional. Dates coinciding with a national holiday (e.g. DF/MG on
 * 21 Apr) are deduped at the counter by level precedence.
 *
 * Second audit 2026-12-14 (all 27 UFs; sources in docs/KNOWLEDGE_GAPS.md
 * G-H5): added AC Dia do Católico, AL Dia do Evangélico, ES N. Sra. da Penha,
 * RJ Carnaval, GO's other servant holidays; fixed citations for CE, MS, PE
 * (Lei 16.059 was revoked by Lei 16.241/2017), RS, SC and DF; SC moves to
 * the Sunday after Aug 11; GO marked servants-only.
 *
 * Servants-only audit 2026-12-21 (all 27 UFs, statutes read): only GO
 * (Lei 20.756/2020 art. 269), SE (Lei 2.148/1977 art. 249), RO (LC 68/1992
 * art. 279), DF (LC 840/2011 art. 278, via the yearly decree) and PR
 * (Lei 18.384/2014) set a servants-only day by permanent law. Every other
 * statute only "commemorates" 28/10; the day off there is a yearly decree
 * (covered by the national Dia do Servidor facultativo). AP and TO statute
 * texts could not be read.
 *
 * Corrections made during the 2026-07-13 legal-basis research pass (these
 * were data bugs, not just missing citations):
 * - PE: was modeled as "first Sunday of March" (Lei nº 13.386/2007). That law
 *   was revoked by Lei nº 16.059, de 8 de junho de 2017, which fixes Data
 *   Magna de Pernambuco on a plain March 6 regardless of weekday. Changed to
 *   a fixed date; the movable-rule mechanism was removed since PE was its
 *   only user.
 * - PB: "Memória de João Pessoa" (Jul 26) was abolished by Lei nº 10.601, de
 *   16 de dezembro de 2015 (effective 2016), which replaced it with "Fundação
 *   do Estado e N. Sra. das Neves" (Aug 5). Removed the stale Jul 26 entry.
 * - PI: "Batalha do Jenipapo" (Mar 13) was never an actual state holiday —
 *   Lei federal nº 9.093/1995 caps each state at one civil holiday, and
 *   Piauí's slot is Oct 19; Mar 13 was only added to the state flag by Lei
 *   nº 5.507/2005. Removed.
 * - RO: "Dia do Evangélico" (Jun 18, Lei nº 1.026/2001) was declared
 *   unconstitutional by the STF (ADI 3940, decided 30/03/2020). Removed.
 */
type Def = {
  name: string;
  /** Legal basis first, then any scope caveat. */
  description?: string;
  /**
   * Only for state civil servants (e.g. a servants' statute): not a general
   * holiday, so it is emitted as `optional` (the user decides, like a
   * ponto facultativo).
   */
  servantsOnly?: boolean;
} & (
  | {
      month: number;
      day: number;
      /** Observed on the first Sunday on/after the date (e.g. SC, Lei 18.531/2022). */
      onSunday?: boolean;
    }
  | {
      /** Movable: days from Easter Sunday (e.g. Carnaval Tuesday = −47). */
      easter: number;
    }
);

function dateOf(def: Def, year: number): string {
  if ("easter" in def) return addDays(easterSunday(year), def.easter);
  const fixed = `${year}-${pad(def.month)}-${pad(def.day)}`;
  return def.onSunday ? addDays(fixed, (7 - dayOfWeek(fixed)) % 7) : fixed;
}

const TABLE: Record<string, Def[]> = {
  AC: [
    { month: 1, day: 20, name: "Dia do Católico", description: "Lei nº 3.137/2016" },
    { month: 1, day: 23, name: "Dia do Evangélico", description: "Lei nº 1.538/2004" },
    { month: 3, day: 8, name: "Dia da Mulher", description: "Lei nº 1.411/2001" },
    { month: 6, day: 15, name: "Aniversário do Estado", description: "Lei nº 14/1964" },
    { month: 9, day: 5, name: "Dia da Amazônia", description: "Lei nº 243/1968" },
    { month: 11, day: 17, name: "Tratado de Petrópolis", description: "Lei nº 57/1965" },
  ],
  AL: [
    {
      month: 6,
      day: 24,
      name: "São João",
      description: "Lei nº 5.508/1993. A Justiça do Trabalho já decidiu que este feriado obriga apenas o funcionalismo público, não o comércio/iniciativa privada",
    },
    {
      month: 6,
      day: 29,
      name: "São Pedro",
      description: "Lei nº 5.509/1993. A Justiça do Trabalho já decidiu que este feriado obriga apenas o funcionalismo público, não o comércio/iniciativa privada",
    },
    {
      month: 9,
      day: 16,
      name: "Emancipação Política",
      description: "Lei nº 9.358/2024 (citada pela imprensa; texto oficial não conferido)",
    },
    { month: 11, day: 30, name: "Dia do Evangélico", description: "Lei nº 7.530/2013" },
  ],
  AP: [
    { month: 3, day: 19, name: "São José", description: "Lei nº 667/2002" },
    { month: 9, day: 13, name: "Criação do Território Federal", description: "Constituição Estadual, art. 355" },
  ],
  AM: [{ month: 9, day: 5, name: "Elevação do Amazonas à Província", description: "Lei Promulgada nº 25/1977" }],
  BA: [{ month: 7, day: 2, name: "Independência da Bahia", description: "Constituição Estadual, art. 6º, §3º" }],
  CE: [{ month: 3, day: 25, name: "Data Magna do Ceará", description: "Constituição Estadual, art. 18, parágrafo único (EC nº 73/2011)" }],
  DF: [
    {
      month: 4,
      day: 21,
      name: "Fundação de Brasília",
      description: "Decreto anual do GDF (lei de origem não confirmada); coincide com Tiradentes",
    },
    {
      month: 11,
      day: 30,
      name: "Dia do Evangélico",
      description:
        "Lei Distrital nº 963/1995. Decisão do TRF1 o afasta para órgãos federais no DF, e o TST já divergiu sobre o efeito trabalhista",
    },
    {
      month: 10,
      day: 28,
      name: "Dia do Servidor Público",
      servantsOnly: true,
      description: "LC nº 840/2011, art. 278 (ponto facultativo pelo decreto anual do GDF). Válido só para servidores públicos do DF; o decreto costuma mudar a data",
    },
  ],
  ES: [
    { easter: 8, name: "Nossa Senhora da Penha (Data Magna)", description: "Lei nº 11.010/2019" },
  ],
  // Lei nº 20.756/2020 (statute of state civil servants), art. 269: closes
  // state offices only — not a general holiday.
  GO: [
    { easter: -47, name: "Carnaval", servantsOnly: true, description: "Lei nº 20.756/2020, art. 269. Válido só para servidores públicos estaduais de GO" },
    {
      month: 7,
      day: 26,
      name: "Fundação da Cidade de Goiás",
      servantsOnly: true,
      description: "Lei nº 20.756/2020, art. 269, II, \"a\". Válido só para servidores públicos estaduais de GO; o governo pode transferir a data",
    },
    {
      month: 10,
      day: 24,
      name: "Pedra Fundamental de Goiânia",
      servantsOnly: true,
      description: "Lei nº 20.756/2020, art. 269, II, \"b\". Válido só para servidores públicos estaduais de GO",
    },
    {
      month: 10,
      day: 28,
      name: "Dia do Servidor Público",
      servantsOnly: true,
      description: "Lei nº 20.756/2020, art. 269, II, \"c\". Válido só para servidores públicos estaduais de GO; o governo pode transferir a data",
    },
  ],
  MA: [
    { month: 7, day: 28, name: "Adesão do Maranhão à Independência", description: "Lei nº 2.457/1964" },
    {
      easter: 60,
      name: "Corpus Christi",
      description: "Lei nº 11.539/2021 (constitucionalidade confirmada pelo TJMA em 2024)",
    },
  ],
  MT: [],
  MS: [
    {
      month: 10,
      day: 11,
      name: "Criação do Estado",
      description: "Data magna (Lei federal nº 9.093/1995), listada no decreto estadual anual; lei estadual não confirmada",
    },
  ],
  MG: [{ month: 4, day: 21, name: "Data Magna de Minas Gerais", description: "Constituição Estadual, art. 256" }],
  PA: [{ month: 8, day: 15, name: "Adesão do Pará à Independência", description: "Lei nº 5.999/1996" }],
  PB: [
    { month: 8, day: 5, name: "Fundação do Estado e N. Sra. das Neves", description: "Lei nº 10.601/2015" },
  ],
  PR: [
    {
      month: 12,
      day: 19,
      name: "Emancipação Política do Paraná",
      servantsOnly: true,
      description:
        "Lei nº 18.384/2014, arts. 1º e 2º. Válido só para servidores públicos estaduais do PR: não é feriado civil (TRT-9); a lei autoriza ponto facultativo em data definida por decreto",
    },
  ],
  PE: [{ month: 3, day: 6, name: "Data Magna de Pernambuco", description: "Lei nº 16.241/2017, art. 49" }],
  PI: [
    { month: 10, day: 19, name: "Dia do Piauí", description: "Lei nº 176/1937" },
  ],
  RJ: [
    { easter: -47, name: "Carnaval", description: "Lei nº 5.243/2008" },
    { month: 4, day: 23, name: "Dia de São Jorge", description: "Lei nº 5.198/2008" },
    {
      easter: 60,
      name: "Corpus Christi",
      description: "Lei nº 11.002/2025 (validada pelo STF na ADI 7898)",
    },
  ],
  RN: [{ month: 10, day: 3, name: "Mártires de Cunhaú e Uruaçu", description: "Lei nº 8.913/2006" }],
  RS: [{ month: 9, day: 20, name: "Revolução Farroupilha (Dia do Gaúcho)", description: "Constituição Estadual, art. 6º" }],
  RO: [
    { month: 1, day: 4, name: "Criação do Estado", description: "Lei nº 2.291/2010" },
    {
      month: 10,
      day: 28,
      name: "Dia do Servidor Público",
      servantsOnly: true,
      description: "LC nº 68/1992, art. 279 (ponto facultativo). Válido só para servidores públicos estaduais de RO; o decreto anual costuma mudar a data",
    },
  ],
  RR: [{ month: 10, day: 5, name: "Criação do Estado", description: "Constituição Estadual, art. 9º" }],
  SC: [
    {
      month: 8,
      day: 11,
      onSunday: true,
      name: "Dia de Santa Catarina",
      description: "Lei nº 18.531/2022. Comemorado no domingo seguinte a 11/08",
    },
  ],
  SP: [{ month: 7, day: 9, name: "Revolução Constitucionalista de 1932", description: "Lei nº 9.497/1997" }],
  SE: [
    { month: 7, day: 8, name: "Emancipação Política de Sergipe", description: "Constituição Estadual, art. 269" },
    // Lei 2.148/1977 (servants' statute) art. 249: no work in state offices.
    {
      month: 10,
      day: 24,
      name: "Adesão de Sergipe à Independência",
      servantsOnly: true,
      description: "Lei nº 2.148/1977, art. 249. Válido só para servidores públicos estaduais de SE; o decreto anual recente não costuma listar esta data",
    },
    {
      month: 10,
      day: 28,
      name: "Dia do Funcionário Público Estadual",
      servantsOnly: true,
      description: "Lei nº 2.148/1977, art. 249. Válido só para servidores públicos estaduais de SE; o governo pode transferir a data (art. 248)",
    },
  ],
  TO: [
    { month: 9, day: 8, name: "N. Sra. da Natividade", description: "Lei nº 627/1993" },
    { month: 10, day: 5, name: "Criação do Estado", description: "Lei nº 98/1989" },
  ],
};

/**
 * State holidays for a UF and year, computed from the rule table. Any year.
 * Servants-only entries come back as `observance: "optional"` with
 * `audience: "servants"`.
 */
export function brStateHolidays(uf: string, year: number): Holiday[] {
  const defs = TABLE[uf] ?? [];
  return defs.map((def) => ({
    date: dateOf(def, year),
    name: def.name,
    level: "regional" as const,
    observance: def.servantsOnly ? ("optional" as const) : ("official" as const),
    ...(def.servantsOnly ? { audience: "servants" as const } : {}),
    ...(def.description ? { description: def.description } : {}),
  }));
}
