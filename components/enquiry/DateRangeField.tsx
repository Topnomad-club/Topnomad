"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import s from "./DateRangeField.module.css";

/* ==========================================================================
   A REAL CALENDAR, REPLACING A FREE-TEXT GUESS. The "Rough dates" field used
   to be a plain `<input>` with a placeholder ("e.g. mid-November, still
   flexible") — no picker at all, client's question, 26 Aug. This is a
   proper two-month range calendar, but it keeps the one thing the free-text
   version got right: a visitor who genuinely has not settled on days yet
   should never be forced to invent a false pair of dates just to submit the
   form. "I'm flexible" stays one tap away, inside the same control.

   THE VALUE IS STILL A PLAIN STRING. EnquiryPage.tsx and the API route both
   read every field generically off `values[key]` — this component owns its
   own UI state (the open calendar, the working range) but reports back the
   same shape every other field already produces, so nothing downstream
   needed to change to support it.
   ========================================================================== */

const MONTH = "short" as const;

function formatRange(range: DateRange): string {
  if (!range.from) return "";
  const from = range.from;
  const to = range.to ?? range.from;
  const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
  const sameYear = from.getFullYear() === to.getFullYear();
  const day = (d: Date) => d.getDate();
  const month = (d: Date) => d.toLocaleDateString("en-GB", { month: MONTH });
  const year = (d: Date) => d.getFullYear();

  if (from.getTime() === to.getTime()) {
    return `${day(from)} ${month(from)} ${year(from)}`;
  }
  if (sameMonth) {
    return `${day(from)} – ${day(to)} ${month(to)} ${year(to)}`;
  }
  if (sameYear) {
    return `${day(from)} ${month(from)} – ${day(to)} ${month(to)} ${year(to)}`;
  }
  return `${day(from)} ${month(from)} ${year(from)} – ${day(to)} ${month(to)} ${year(to)}`;
}

export function DateRangeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();
  const [months, setMonths] = useState(2);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 560px)");
    const apply = () => setMonths(mq.matches ? 1 : 2);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const select = (r: DateRange | undefined) => {
    setRange(r);
    if (r?.from && r?.to) {
      onChange(formatRange(r));
      setOpen(false);
    }
  };

  const setFlexible = () => {
    setRange(undefined);
    onChange("Flexible — still deciding");
    setOpen(false);
  };

  const clear = () => {
    setRange(undefined);
    onChange("");
  };

  return (
    <div className={s.wrap} ref={wrapRef}>
      <span className={s.label}>{label}</span>
      <button
        type="button"
        className={s.trigger}
        data-empty={!value || undefined}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {value || "Choose dates"}
      </button>

      {open && (
        <div className={s.popover} role="dialog" aria-label="Choose dates">
          <DayPicker
            className={s.calendar}
            mode="range"
            numberOfMonths={months}
            selected={range}
            onSelect={select}
            defaultMonth={range?.from}
            disabled={{ before: new Date() }}
            showOutsideDays
          />
          <div className={s.actions}>
            <button type="button" className={s.flexible} onClick={setFlexible}>
              I&rsquo;m flexible on dates
            </button>
            {value && (
              <button type="button" className={s.clear} onClick={clear}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
