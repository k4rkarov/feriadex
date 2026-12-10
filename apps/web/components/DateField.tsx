"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@feriadex/i18n";
import { brDate, maskBrDate, parseBrDate } from "../lib/brDate";
import s from "./DateField.module.css";

/**
 * Date input that always shows `DD/MM/AAAA`, independent of the browser
 * locale (native `<input type="date">` follows the OS/browser language).
 * Value in/out is ISO `YYYY-MM-DD`; the parent only sees complete, valid
 * dates. A calendar button opens the native picker as a convenience.
 */
export function DateField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (iso: string) => void;
  label: string;
}) {
  const [text, setText] = useState(() => brDate(value));
  const picker = useRef<HTMLInputElement>(null);

  // Follow external changes (shared study, recents, picker).
  useEffect(() => {
    if (parseBrDate(text) !== value) setText(brDate(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const invalid = text.length === 10 && parseBrDate(text) === null;

  return (
    <div className={s.wrap}>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={t("form.datePlaceholder")}
        aria-label={label}
        aria-invalid={invalid}
        className={s.input}
        value={text}
        onChange={(e) => {
          const next = maskBrDate(e.target.value);
          setText(next);
          const iso = parseBrDate(next);
          if (iso) onChange(iso);
        }}
        onBlur={() => {
          if (!parseBrDate(text)) setText(brDate(value));
        }}
      />
      {/* Two paths to the native picker, split by pointer type (CSS):
          - mouse: this button calls showPicker() on the input below, which
            lets clicks pass through;
          - touch: the transparent input sits over the icon and takes the
            tap itself — iOS Safari / some Android only open their picker
            for a real tap on the input, never via showPicker(). */}
      <button
        type="button"
        className={s.btn}
        aria-label={t("form.openCalendar")}
        onClick={() => {
          try {
            picker.current?.showPicker?.();
          } catch {
            // Unsupported — typing the date still works.
          }
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className={s.icon}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>
      <input
        ref={picker}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        className={s.native}
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
      />
    </div>
  );
}
