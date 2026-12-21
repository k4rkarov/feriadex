import { ANY_DATE } from "@feriadex/core";
import { encodeStudy, parseStudy, type Study } from "./share";
import { DEFAULT_REGIME, isRegime } from "./regime";

const KEY = "feriadex:recents";
const MAX = 8;

export interface RecentStudy {
  study: Study;
  savedAt: number;
  /** City display name, captured at save time (city lists load per UF, async). */
  cityName?: string;
}

function read(): RecentStudy[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(list: RecentStudy[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage unavailable/full — best-effort only, nothing to recover
  }
}

/**
 * Stored studies are re-validated through the shared-link parser (storage can
 * be stale or edited); entries that don't survive the round-trip are dropped.
 */
export function loadRecents(): RecentStudy[] {
  return read().flatMap((r) => {
    try {
      if (typeof r?.savedAt !== "number") return [];
      // Entries saved before the 3-way regime selector carry `clt: boolean`.
      const legacy = r.study as Study & { clt?: boolean };
      const raw: Study = isRegime(legacy.regime)
        ? legacy
        : { ...legacy, regime: legacy.clt === false ? "pj" : DEFAULT_REGIME };
      const p = parseStudy(encodeStudy(raw));
      if (!p.from || !p.to || p.availableDays === undefined || !p.week) return [];
      const study: Study = {
        uf: p.uf ?? "",
        city: p.city ?? null,
        regime: p.regime ?? DEFAULT_REGIME,
        availableDays: p.availableDays,
        div: p.div ?? [],
        banco: p.banco ?? 0,
        bancoMode: p.bancoMode ?? "attach",
        bancoRule: p.bancoRule ?? ANY_DATE,
        bancoTarget: p.bancoTarget ?? null,
        from: p.from,
        to: p.to,
        week: p.week,
        excluded: p.excluded ?? [],
        picks: p.picks ?? [],
        custom: p.custom ?? [],
        optIn: p.optIn ?? [],
        entitlement: p.entitlement,
        ownBlocks: p.ownBlocks,
      };
      const cityName =
        study.city != null && typeof r.cityName === "string" ? r.cityName.slice(0, 100) : undefined;
      return [{ savedAt: r.savedAt, study, cityName }];
    } catch {
      return [];
    }
  });
}

/** Save (bumping an identical existing entry to the front instead of duplicating it), capped at 8. */
export function saveRecent(study: Study, cityName?: string): RecentStudy[] {
  const encoded = JSON.stringify(study);
  const list = read().filter((r) => JSON.stringify(r.study) !== encoded);
  list.unshift({ study, savedAt: Date.now(), cityName });
  const capped = list.slice(0, MAX);
  write(capped);
  return capped;
}

export function removeRecent(savedAt: number): RecentStudy[] {
  const list = read().filter((r) => r.savedAt !== savedAt);
  write(list);
  return list;
}
