"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  addDays,
  ANY_DATE,
  chooseExtraPlan,
  diffDays,
  splitRange,
  type ExtraTarget,
  type WorkingWeek,
} from "@feriadex/core";
import {
  brCities,
  holidayLists,
  BR_STATES,
  type BrCity,
} from "@feriadex/holidays";
import { t } from "@feriadex/i18n";
import {
  bancoPlacement,
  buildCalendar,
  buildSchemes,
  computeBancoOptions,
  computePeriods,
  periodsForTarget,
  DEFAULT_WEEK,
  loadHolidays,
  plusYearsISO,
  todayISO,
  type HolidaySets,
  type Scheme,
  type SplitConfig,
} from "./model";
import { encodeStudy, parseStudy, type Study } from "../../lib/share";
import { asset } from "../../lib/asset";
import {
  customKey,
  expandCustom,
  loadCustom,
  mergeCustom,
  saveCustom,
  type CustomHoliday,
} from "../../lib/customHolidays";
import { holidayReportUrl } from "../../lib/report";
import { MAX_RANGE_DAYS } from "../../lib/limits";
import {
  DEFAULT_REGIME,
  POLICY_OF,
  REGIME_GROUPS,
  SERVANT_BONDS,
  groupOf,
  isServant,
  type Regime,
} from "../../lib/regime";
import { setCurrentRegime } from "../../lib/regimeStore";
import { loadRecents, removeRecent, saveRecent, type RecentStudy } from "../../lib/recents";
import { InfoTip } from "../../components/InfoTip";
import { Segmented } from "../../components/Segmented";
import { SearchSelect } from "../../components/SearchSelect";
import { DateField } from "../../components/DateField";
import { WorkingWeekPicker } from "./WorkingWeekPicker";
import { SplitEditor, type SplitInitial } from "./SplitEditor";
import { HolidayCounter } from "./HolidayCounter";
import { CalendarView } from "./CalendarView";
import { RecentStudies } from "./RecentStudies";
import s from "./Optimizer.module.css";

export function Optimizer() {
  // Defaults must match the server-rendered HTML; a shared study from the URL
  // is applied AFTER mount (effect below) to avoid a hydration mismatch.
  const [uf, setUf] = useState("");
  const [cities, setCities] = useState<BrCity[]>([]);
  const [cityIbge, setCityIbge] = useState<number | null>(null);
  const [week, setWeek] = useState<WorkingWeek>(DEFAULT_WEEK);
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(addDays(plusYearsISO(todayISO(), 1), -1));
  const [regime, setRegime] = useState<Regime>(DEFAULT_REGIME);
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());
  // Days that start unchecked (servants-only days for a celetista) and the
  // user turned on.
  const [optIn, setOptIn] = useState<ReadonlySet<string>>(new Set());
  const [sets, setSets] = useState<HolidaySets | null>(null);
  const [config, setConfig] = useState<SplitConfig | null>(null);
  const [copied, setCopied] = useState(false);
  const [splitInitial, setSplitInitial] = useState<SplitInitial | null>(null);
  const [wantDiv, setWantDiv] = useState<number[] | null>(null);
  const [wantPicks, setWantPicks] = useState<string[] | null>(null);
  // Banco placement the user picked in the result (null = the suggested one),
  // and one carried by a restored study, applied once its plan exists.
  const [bancoChoice, setBancoChoice] = useState<ExtraTarget | null>(null);
  const [wantBancoTarget, setWantBancoTarget] = useState<ExtraTarget | null>(null);
  const [recents, setRecents] = useState<RecentStudy[]>([]);
  // "Meus feriados": saved in the browser; a shared study's ones are merged in.
  const [custom, setCustom] = useState<CustomHoliday[]>([]);
  const updateCustom = (f: (prev: CustomHoliday[]) => CustomHoliday[]) =>
    setCustom((prev) => {
      const next = f(prev);
      saveCustom(next);
      return next;
    });

  // Apply a study (from the shared-link URL or a saved recent) to every
  // field it touches. `appliedDiv` is reset here so the scheme-matching
  // effect below gets a fresh one-shot attempt on each restore, not just the
  // very first one.
  const appliedDiv = useRef(false);
  const applyStudy = (p: Partial<Study>) => {
    if (p.uf !== undefined) setUf(p.uf);
    if (p.city !== undefined) setCityIbge(p.city);
    if (p.regime !== undefined) setRegime(p.regime);
    if (p.week) setWeek(p.week);
    if (p.from) setFrom(p.from);
    if (p.to) setTo(p.to);
    if (p.excluded) setExcluded(new Set(p.excluded));
    setOptIn(new Set(p.optIn ?? []));
    if (p.custom?.length) updateCustom((prev) => mergeCustom(prev, p.custom!));
    appliedDiv.current = false;
    setWantDiv(p.div ?? null);
    setWantPicks(p.picks?.length ? p.picks : null);
    setWantBancoTarget(p.bancoTarget ?? null);
    setBancoChoice(p.bancoTarget ?? null);
    setSplitInitial({
      availableDays: p.availableDays,
      periods: p.div?.length,
      banco: p.banco,
      bancoSettings: { mode: p.bancoMode, rule: p.bancoRule },
      blocks: p.regime === "pj" || p.ownBlocks ? p.div : undefined,
      entitlement: p.entitlement,
    });
  };

  // Apply a shared study from the URL, and load saved recents — both once,
  // after hydration.
  useEffect(() => {
    setCustom(loadCustom());
    applyStudy(parseStudy(window.location.search));
    setRecents(loadRecents());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Split rules: the picked "Dias disponíveis" option's, else the regime's.
  const policy = config?.policy ?? POLICY_OF[regime];
  // The header shows the law of the picked regime.
  useEffect(() => setCurrentRegime(regime), [regime]);

  // Load the city list when the state changes (keeps a restored city on mount;
  // the city is reset in the state selector's onChange, not here).
  useEffect(() => {
    let live = true;
    brCities(uf, asset("/data/holidays")).then((c) => {
      if (live) setCities(c);
    });
    return () => {
      live = false;
    };
  }, [uf]);

  // Search window must run forward and stay bounded (a huge range would
  // freeze the tab). Dates themselves are already validated by DateField /
  // parseStudy.
  const span = diffDays(to, from);
  const rangeError =
    span < 0 ? t("form.rangeReversed") : span > MAX_RANGE_DAYS ? t("form.rangeTooLong") : null;

  // Load holiday sets whenever state / city / period change.
  useEffect(() => {
    if (rangeError) {
      setSets(null);
      return;
    }
    let live = true;
    loadHolidays(
      uf,
      cityIbge,
      from,
      to,
      regime === "fp" ? "statutory" : regime === "fpc" ? "celetista" : undefined,
    ).then((res) => {
      if (live) setSets(res);
    });
    return () => {
      live = false;
    };
  }, [uf, cityIbge, from, to, rangeError, regime]);

  // Official sets + the user's own holidays for the window.
  const customDates = useMemo(() => expandCustom(custom, from, to), [custom, from, to]);
  const allSets = useMemo(
    () => (sets ? { ...sets, custom: customDates } : null),
    [sets, customDates],
  );

  // A celetista servant sees the servants-only days unchecked: they count
  // only if the user turns them on (`optIn`).
  // (A date that is also a general holiday — municipal, "Meus feriados"… —
  // stays on: the check is per date.)
  const offByDefault = useMemo(() => {
    if (regime !== "fpc" || !allSets) return new Set<string>();
    const general = new Set(
      [
        ...allSets.national,
        ...allSets.regional,
        ...allSets.municipal,
        ...allSets.facultative,
        ...allSets.custom,
      ]
        .filter((h) => h.audience !== "servants")
        .map((h) => h.date),
    );
    return new Set(
      allSets.facultative
        .filter((h) => h.audience === "servants" && !general.has(h.date))
        .map((h) => h.date),
    );
  }, [allSets, regime]);
  const effExcluded = useMemo(() => {
    if (!offByDefault.size) return excluded;
    const next = new Set(excluded);
    for (const d of offByDefault) if (!optIn.has(d)) next.add(d);
    return next;
  }, [excluded, offByDefault, optIn]);
  const toggleDates = (dates: string[], include: boolean) => {
    const def = dates.filter((d) => offByDefault.has(d));
    // Off-by-default dates are decided by `optIn` only, but may still sit in
    // `excluded` from another regime (unchecked as estatutário): clear them
    // when turning them on.
    const rest = include ? dates : dates.filter((d) => !offByDefault.has(d));
    if (def.length)
      setOptIn((prev) => {
        const next = new Set(prev);
        for (const d of def) {
          if (include) next.add(d);
          else next.delete(d);
        }
        return next;
      });
    if (rest.length)
      setExcluded((prev) => {
        const next = new Set(prev);
        for (const d of rest) {
          if (include) next.delete(d);
          else next.add(d);
        }
        return next;
      });
  };

  const lists = sets
    ? holidayLists(
        sets.national,
        sets.regional,
        sets.municipal,
        sets.facultative,
      )
    : null;

  // Valid split schemes (ranked), for the current inputs.
  const schemeData = useMemo(() => {
    if (!config || !allSets) return null;
    const calendar = buildCalendar(week, allSets, effExcluded);
    const allowStart = policy.vacationStartAllowed;
    const extra = bancoPlacement(config, from, to);

    let schemes: Scheme[];
    if (config.customParts) {
      schemes = [{ parts: config.customParts, isRH: false, maxRest: 0 }];
    } else if (policy.fixedParts) {
      schemes = [{ parts: [...policy.fixedParts], isRH: false, maxRest: 0 }];
    } else {
      // Suggestions skip tiny blocks when the law has no minimum (servidor).
      const sugMin = policy.suggestMinBlockDays ?? 0;
      const rh = policy.presets
        .filter((p) => p.totalDays === config.availableDays)
        .map((p) => p.parts);
      schemes = buildSchemes(
        calendar,
        config.availableDays,
        config.periods,
        extra,
        Math.max(policy.minMainBlockDays, sugMin),
        Math.max(policy.minOtherBlockDays, sugMin),
        from,
        to,
        allowStart,
        rh,
        policy.countsWorkingDays,
      );
    }
    // One block per slice of the window (raios X: one per semester).
    const ranges = policy.blockPerSlice
      ? splitRange(from, to, schemes[0]?.parts.length ?? 1)
      : undefined;
    const workingDays = Boolean(policy.countsWorkingDays);
    return schemes.length
      ? { schemes, cal: calendar, allowStart, extra, ranges, workingDays }
      : null;
  }, [config, allSets, week, policy, from, to, effExcluded]);

  const [schemeIdx, setSchemeIdx] = useState(0);
  // The scheme list last shown: the selection resets only when it changes
  // (a recompute with the same ranked list keeps the user's / restored pick).
  const shownSchemes = useRef("");
  useEffect(() => {
    if (!schemeData || !config) return;
    const listKey = schemeData.schemes.map((sc) => sc.parts.join("+")).join("|");
    const changed = listKey !== shownSchemes.current;
    shownSchemes.current = listKey;
    // On each restore (URL or a recent), select the scheme matching its `div`
    // — once the restored split settings have reached `config` (SplitEditor
    // re-seeds a render later; matching earlier would test the old schemes).
    if (!appliedDiv.current && wantDiv?.length) {
      const total = wantDiv.reduce((a, b) => a + b, 0);
      if (config.customParts) {
        appliedDiv.current = true;
      } else if (config.periods === wantDiv.length && config.availableDays === total) {
        appliedDiv.current = true;
        const key = [...wantDiv].sort((a, b) => a - b).join(",");
        const i = schemeData.schemes.findIndex(
          (sc) => [...sc.parts].sort((a, b) => a - b).join(",") === key,
        );
        setSchemeIdx(i >= 0 ? i : 0);
        return;
      }
    }
    if (changed) setSchemeIdx(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schemeData]);

  // Per-period month options for the selected scheme, plus where the banco
  // days can go (attached to a period / separate), each ranked as a full plan.
  const plan = useMemo(() => {
    if (!schemeData || !config) return null;
    const sc = schemeData.schemes[Math.min(schemeIdx, schemeData.schemes.length - 1)];
    if (!sc) return null;
    const base = computePeriods(
      schemeData.cal,
      sc.parts,
      from,
      to,
      schemeData.allowStart,
      schemeData.ranges,
      schemeData.workingDays,
    );
    if (base.some((p) => p.options.length === 0)) return null;
    const banco = schemeData.extra
      ? computeBancoOptions(schemeData.cal, base, schemeData.extra, from, to)
      : null;
    return { base, banco };
  }, [schemeData, schemeIdx, config, from, to]);

  // The suggested placement, unless the user picked a period for a
  // month-limited banco ("Ativar no período") and it still fits.
  const suggested = plan?.banco
    ? chooseExtraPlan(plan.banco.plans, config?.bancoMode === "attach")
    : undefined;
  const userPicks = config?.bancoMode === "attach" && config.bancoRule.kind === "month";
  const bancoTarget =
    userPicks &&
    bancoChoice != null &&
    plan?.banco?.plans.some((p) => p.target === bancoChoice)
      ? bancoChoice
      : (suggested?.target ?? null);
  const bancoFeasible = useMemo(
    () =>
      new Set(
        (plan?.banco?.plans ?? [])
          .map((p) => p.target)
          .filter((t): t is number => t !== "separate"),
      ),
    [plan],
  );

  const periods = useMemo(() => {
    if (!plan) return null;
    if (!plan.banco) return plan.base;
    if (bancoTarget == null) return null;
    return periodsForTarget(plan.base, plan.banco, bancoTarget);
  }, [plan, bancoTarget]);

  const bancoNoFit = Boolean(plan?.banco && plan.banco.plans.length === 0);
  const noFit = Boolean(config && sets && !plan);

  // date → holiday name, for the clickable calendar days.
  const holidayNames = useMemo(() => {
    const m = new Map<string, string>();
    if (allSets) {
      for (const h of [
        ...allSets.national,
        ...allSets.regional,
        ...allSets.municipal,
        ...allSets.facultative,
        ...allSets.custom,
      ]) {
        if (!m.has(h.date)) m.set(h.date, h.name);
      }
    }
    return m;
  }, [allSets]);

  const copyLink = (picks: string[]) => {
    const cur =
      schemeData?.schemes[
        Math.min(schemeIdx, (schemeData?.schemes.length ?? 1) - 1)
      ];
    const study: Study = {
      uf,
      city: cityIbge,
      regime,
      availableDays: config?.availableDays ?? 30,
      div: config?.customParts ?? cur?.parts ?? [],
      banco: config?.banco ?? 0,
      bancoMode: config?.bancoMode ?? "attach",
      bancoRule: config?.bancoRule ?? ANY_DATE,
      bancoTarget: plan?.banco ? bancoTarget : null,
      from,
      to,
      week,
      excluded: [...excluded],
      optIn: [...optIn].filter((d) => offByDefault.has(d)),
      entitlement: config?.entitlement ?? undefined,
      ownBlocks: regime !== "pj" && config?.customParts != null,
      picks,
      custom,
    };
    setRecents(saveRecent(study, cities.find((c) => c.ibge === cityIbge)?.name));
    const url = `${window.location.origin}${window.location.pathname}?${encodeStudy(study)}`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <section className={s.wrap}>
      <RecentStudies
        recents={recents}
        onApply={applyStudy}
        onRemove={(savedAt) => setRecents(removeRecent(savedAt))}
      />
      <div className={s.controls}>
        <div className={s.field}>
          <span>
            {t("form.regime")}
            <InfoTip text={t("form.regime.info")} />
          </span>
          <Segmented
            value={groupOf(regime)}
            // Re-clicking "Servidor" keeps the picked bond (celetista).
            onChange={(g) => {
              if (g !== groupOf(regime)) setRegime(g);
            }}
            label={t("form.regime")}
            options={REGIME_GROUPS.map((r) => ({
              value: r,
              label: t(`regime.${r}`),
              title: t(`regime.hint.${r}`),
            }))}
          />
        </div>

        {isServant(regime) && (
          <div className={s.field}>
            <span>
              {t("regime.bond")}
              <InfoTip text={t("regime.bond.info")} />
            </span>
            <Segmented
              value={regime as (typeof SERVANT_BONDS)[number]}
              onChange={setRegime}
              label={t("regime.bond")}
              options={SERVANT_BONDS.map((b) => ({ value: b, label: t(`regime.bond.${b}`) }))}
            />
          </div>
        )}

        <div className={s.field}>
          <span>
            {t("form.state")}
            <InfoTip text={t("form.state.info")} />
          </span>
          <SearchSelect
            value={uf}
            onChange={(v) => {
              setUf(v);
              setCityIbge(null);
            }}
            options={[
              { value: "", label: t("form.stateNone") },
              ...[...BR_STATES]
                .sort((a, b) => a.uf.localeCompare(b.uf))
                .map((st) => ({ value: st.uf, label: `${st.uf} | ${st.name}` })),
            ]}
          />
        </div>

        <div className={s.field}>
          <span>
            {t("form.city")}
            <InfoTip text={t("form.city.info")} />
          </span>
          <SearchSelect
            value={cityIbge != null ? String(cityIbge) : ""}
            onChange={(v) => setCityIbge(v ? Number(v) : null)}
            options={[
              { value: "", label: t("form.cityNone") },
              ...cities.map((c) => ({ value: String(c.ibge), label: c.name })),
            ]}
          />
        </div>
      </div>

      {lists && (
        <HolidayCounter
          lists={lists}
          excluded={effExcluded}
          onToggleDate={(date) => toggleDates([date], effExcluded.has(date))}
          custom={custom}
          customDefaultDate={from}
          onAddCustom={(h) => updateCustom((prev) => mergeCustom(prev, [h]))}
          onDeleteCustom={(h) =>
            updateCustom((prev) => prev.filter((x) => customKey(x) !== customKey(h)))
          }
          reportUrl={holidayReportUrl(
            [cities.find((c) => c.ibge === cityIbge)?.name, uf].filter(Boolean).join("/") ||
              t("form.stateNone"),
          )}
          onToggleAll={toggleDates}
        />
      )}

      <div className={s.controls}>
        <div className={s.weekWrap}>
          <WorkingWeekPicker value={week} onChange={setWeek} />
        </div>
        <label className={s.field}>
          <span>{t("form.from")}</span>
          <DateField value={from} onChange={setFrom} label={t("form.from")} />
        </label>
        <label className={s.field}>
          <span>{t("form.to")}</span>
          <DateField value={to} onChange={setTo} label={t("form.to")} />
        </label>
      </div>

      <div className={s.split}>
        <h2 className={s.h2}>
          {t("split.heading")}
          <InfoTip text={t("split.heading.info")} />
        </h2>
        <SplitEditor
          regime={regime}
          onChange={setConfig}
          schemes={schemeData?.schemes ?? []}
          selectedScheme={
            schemeData
              ? Math.min(schemeIdx, schemeData.schemes.length - 1)
              : 0
          }
          onSelectScheme={setSchemeIdx}
          initial={splitInitial ?? undefined}
          from={from}
          bancoTarget={typeof bancoTarget === "number" ? bancoTarget : null}
          bancoFeasible={bancoFeasible}
          onBancoTarget={(i) => {
            setWantBancoTarget(null);
            setBancoChoice(i);
          }}
        />
        {rangeError && <p className={s.error}>{rangeError}</p>}
        {noFit && <p className={s.error}>{t("result.noFit")}</p>}
        {bancoNoFit && <p className={s.error}>{t("banco.noFit")}</p>}
        {periods && schemeData && (
          <CalendarView
            periods={periods}
            cal={schemeData.cal}
            names={holidayNames}
            from={from}
            to={to}
            workingDays={schemeData.workingDays}
            onShare={copyLink}
            copied={copied}
            // Restored picks index the restored banco placement: wait for it.
            initialPicks={
              wantBancoTarget == null || wantBancoTarget === bancoTarget ? wantPicks : null
            }
            onPicksApplied={() => {
              setWantPicks(null);
              setWantBancoTarget(null);
            }}
          />
        )}
      </div>
    </section>
  );
}
