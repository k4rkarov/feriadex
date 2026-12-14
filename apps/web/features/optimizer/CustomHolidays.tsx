"use client";

import { useState } from "react";
import { t } from "@feriadex/i18n";
import { DateField } from "../../components/DateField";
import { brDate } from "../../lib/brDate";
import { cleanName, customKey, type CustomHoliday } from "../../lib/customHolidays";
import { MAX_CUSTOM_HOLIDAYS, MAX_CUSTOM_NAME } from "../../lib/limits";
import s from "./CustomHolidays.module.css";

/**
 * "Meus feriados": holidays the user adds for days off the official lists
 * miss (saved in the browser by the parent). Each can repeat every year and
 * be deleted.
 */
export function CustomHolidays({
  items,
  defaultDate,
  onAdd,
  onDelete,
}: {
  items: CustomHoliday[];
  /** Date the form starts on (the search window start). */
  defaultDate: string;
  onAdd: (h: CustomHoliday) => void;
  onDelete: (h: CustomHoliday) => void;
}) {
  const [date, setDate] = useState(defaultDate);
  const [name, setName] = useState("");
  const [yearly, setYearly] = useState(false);
  const full = items.length >= MAX_CUSTOM_HOLIDAYS;
  const clean = cleanName(name);

  const add = () => {
    if (!clean || full) return;
    onAdd({ date, name: clean, yearly });
    setName("");
  };

  return (
    <div className={s.wrap}>
      {items.length ? (
        <ul className={s.list}>
          {items.map((h) => (
            <li key={customKey(h)} className={s.item}>
              <span className={s.date}>
                {h.yearly ? brDate(h.date).slice(0, 5) : brDate(h.date)}
              </span>
              <span className={s.name}>
                {h.name}
                {h.yearly && <em className={s.tag}>{t("custom.yearlyTag")}</em>}
              </span>
              <button
                type="button"
                className={s.delete}
                onClick={() => onDelete(h)}
                aria-label={`${t("custom.delete")} ${h.name}`}
                title={t("custom.delete")}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.hint}>{t("custom.empty")}</p>
      )}

      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <label className={`${s.field} ${s.dateField}`}>
          <span>{t("custom.date")}</span>
          <DateField value={date} onChange={setDate} label={t("custom.date")} />
        </label>
        <label className={`${s.field} ${s.nameField}`}>
          <span>{t("custom.name")}</span>
          <input
            type="text"
            value={name}
            maxLength={MAX_CUSTOM_NAME}
            placeholder={t("custom.namePlaceholder")}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={yearly} onChange={(e) => setYearly(e.target.checked)} />
          {t("custom.yearly")}
        </label>
        <button type="submit" className={s.add} disabled={!clean || full}>
          {t("custom.add")}
        </button>
      </form>
      <p className={s.hint}>{full ? t("custom.full") : t("custom.note")}</p>
    </div>
  );
}
