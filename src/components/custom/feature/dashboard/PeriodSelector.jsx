"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  DEFAULT_DASHBOARD_PERIOD,
  normalizePeriod,
} from "@/lib/api/dashboard";
import { DASHBOARD_PERIODS } from "@/lib/enums";

/**
 * Persists a period (or metric) value in localStorage under storageKey.
 */
export function useStoredDashboardValue(
  storageKey,
  defaultValue,
  validate = (v) => v
) {
  const [value, setValue] = useState(defaultValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = storageKey ? localStorage.getItem(storageKey) : null;
      if (saved) {
        setValue(validate(saved));
      }
    } catch {
      // localStorage unavailable
    } finally {
      setHydrated(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const updateValue = (next) => {
    const valid = validate(next);
    setValue(valid);
    try {
      if (storageKey) {
        localStorage.setItem(storageKey, String(valid));
      }
    } catch {
      // localStorage unavailable
    }
  };

  return [value, updateValue, hydrated];
}

export function useStoredPeriod(storageKey) {
  return useStoredDashboardValue(
    storageKey,
    DEFAULT_DASHBOARD_PERIOD,
    normalizePeriod
  );
}

export default function PeriodSelector({ value, onChange }) {
  const t = useTranslations("dashboard.periods");

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
      {DASHBOARD_PERIODS.map((period) => {
        const active = value === period;
        return (
          <button
            key={period}
            type="button"
            onClick={() => onChange(period)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t(period)}
          </button>
        );
      })}
    </div>
  );
}
