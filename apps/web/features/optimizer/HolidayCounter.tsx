"use client";

import { useEffect, useRef, useState } from "react";
import type { Holiday } from "@feriadex/core";
import { holidayConfidence, type HolidayLists } from "@feriadex/holidays";
import { t, type MessageKey } from "@feriadex/i18n";
import { InfoTip } from "../../components/InfoTip";
import type { CustomHoliday } from "../../lib/customHolidays";
import { brDate } from "./model";
import { CustomHolidays } from "./CustomHolidays";
import s from "./HolidayCounter.module.css";

type Level = "national" | "regional" | "municipal" | "facultative" | "custom";

export function HolidayCounter({
  lists,
  excluded,
  onToggleDate,
  onToggleAll,
  custom,
  customDefaultDate,
  onAddCustom,
  onDeleteCustom,
  reportUrl,
}: {
  lists: HolidayLists;
  excluded: ReadonlySet<string>;
  onToggleDate: (date: string) => void;
  onToggleAll: (dates: string[], include: boolean) => void;
  /** The user's own holidays ("Meus feriados"). */
  custom: CustomHoliday[];
  customDefaultDate: string;
  onAddCustom: (h: CustomHoliday) => void;
  onDeleteCustom: (h: CustomHoliday) => void;
  /** Prefilled "report a wrong/missing municipal holiday" issue link. */
  reportUrl: string;
}) {
  const [open, setOpen] = useState<Level | null>(null);

  const chip = (level: Level, label: string) => {
    const count = level === "custom" ? custom.length : lists[level].length;
    const active = open === level;
    return (
      <button
        type="button"
        className={active ? s.chipActive : s.chip}
        onClick={() => setOpen(active ? null : level)}
        disabled={count === 0 && level !== "custom"}
        aria-expanded={active}
      >
        <strong>{count}</strong> {label}
      </button>
    );
  };

  return (
    <div className={s.counter}>
      <div className={s.chips}>
        {chip("national", t("counter.national"))}
        {chip("regional", t("counter.regional"))}
        {chip("municipal", t("counter.municipal"))}
        {chip("facultative", t("counter.facultative"))}
        {chip("custom", t("counter.custom"))}
      </div>

      {open === "custom" && (
        <CustomHolidays
          items={custom}
          defaultDate={customDefaultDate}
          onAdd={onAddCustom}
          onDelete={onDeleteCustom}
        />
      )}
      {open && open !== "custom" && (
        <HolidayList
          items={lists[open]}
          excluded={excluded}
          onToggleDate={onToggleDate}
          onToggleAll={onToggleAll}
          showConfidence={open === "municipal"}
        />
      )}
      {open === "municipal" && (
        <p className={s.report}>
          {t("report.question")}{" "}
          <a href={reportUrl} target="_blank" rel="noopener noreferrer">
            {t("report.link")}
          </a>
        </p>
      )}
    </div>
  );
}

function HolidayList({
  items,
  excluded,
  onToggleDate,
  onToggleAll,
  showConfidence,
}: {
  items: Holiday[];
  excluded: ReadonlySet<string>;
  onToggleDate: (date: string) => void;
  onToggleAll: (dates: string[], include: boolean) => void;
  /** Grade each entry (municipal data quality varies). */
  showConfidence: boolean;
}) {
  const allRef = useRef<HTMLInputElement>(null);
  const dates = items.map((h) => h.date);
  const excludedCount = dates.filter((d) => excluded.has(d)).length;
  const allChecked = excludedCount === 0;

  useEffect(() => {
    if (allRef.current) {
      allRef.current.indeterminate =
        excludedCount > 0 && excludedCount < dates.length;
    }
  }, [excludedCount, dates.length]);

  return (
    <ul className={s.list}>
      <li>
        <label className={`${s.item} ${s.itemAll}`}>
          <input
            ref={allRef}
            type="checkbox"
            checked={allChecked}
            onChange={(e) => onToggleAll(dates, e.target.checked)}
          />
          <span>{t("counter.all")}</span>
        </label>
      </li>
      {items.map((h) => (
        <li key={h.date}>
          <label className={s.item}>
            <input
              type="checkbox"
              checked={!excluded.has(h.date)}
              onChange={() => onToggleDate(h.date)}
            />
            <span className={s.date}>{brDate(h.date)}</span>
            <span>
              {h.name}
              {h.description ? (
                <em className={s.desc}> — {h.description}</em>
              ) : null}
            </span>
          </label>
          {showConfidence && <Confidence h={h} />}
        </li>
      ))}
    </ul>
  );
}

function Confidence({ h }: { h: Holiday }) {
  const c = holidayConfidence(h);
  return (
    <span className={`${s.conf} ${s[`conf_${c}`]}`}>
      {t(`conf.${c}` as MessageKey)}
      {c === "unknown" && <InfoTip text={t("conf.unknown.info")} />}
    </span>
  );
}
