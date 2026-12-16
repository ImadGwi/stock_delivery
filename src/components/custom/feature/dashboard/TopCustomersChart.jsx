"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getDashboardTopCustomers } from "@/lib/api/dashboard";
import RankedBarChart from "@/components/custom/feature/dashboard/RankedBarChart";
import PeriodSelector, {
  useStoredDashboardValue,
  useStoredPeriod,
} from "@/components/custom/feature/dashboard/PeriodSelector";

export default function TopCustomersChart({
  storageKey = "dash-top-customers-period",
  metricStorageKey = "dash-top-customers-metric",
  allowPriceSwitch = true,
}) {
  const t = useTranslations("dashboard");
  const [period, setPeriod, periodHydrated] = useStoredPeriod(storageKey);
  const [metric, setMetric, metricHydrated] = useStoredDashboardValue(
    metricStorageKey,
    "quantity",
    (v) => (allowPriceSwitch && v === "price" ? "price" : "quantity")
  );
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const effectiveMetric = allowPriceSwitch ? metric : "quantity";

  useEffect(() => {
    if (!periodHydrated || !metricHydrated) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getDashboardTopCustomers(period, effectiveMetric);
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.customers ?? res?.data ?? [];
        setItems(list.slice(0, 5));
      } catch {
        if (!active) return;
        setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [period, effectiveMetric, periodHydrated, metricHydrated]);

  const getValue = (item) =>
    effectiveMetric === "price"
      ? Number(item?.totalPrice ?? item?.price ?? 0)
      : Number(item?.quantity ?? 0);


  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("topCustomers.title")}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {allowPriceSwitch && (
            <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => setMetric("quantity")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  effectiveMetric === "quantity"
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("topCustomers.byQuantity")}
              </button>
              <button
                type="button"
                onClick={() => setMetric("price")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  effectiveMetric === "price"
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("topCustomers.byPrice")}
              </button>
            </div>
          )}

          <PeriodSelector value={period} onChange={setPeriod} />
        </div>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-8 text-center text-sm text-danger">{t("error")}</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <RankedBarChart data={items.map((item) => ({ ...item, label: item?.customerName ?? item?.name ?? item?.customerId, key: item?.customerId, value: getValue(item) }))} valueKey="value" valueLabel={effectiveMetric === "price" ? "DZD" : t("topCustomers.units")} formatter={(value) => `${Number(value).toLocaleString()} ${effectiveMetric === "price" ? "DZD" : t("topCustomers.units")}`} />
      )}
    </section>
  );
}
