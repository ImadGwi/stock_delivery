"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getCustomerDashboardTopProducts } from "@/lib/api/dashboard";
import PeriodSelector, {
  useStoredPeriod,
} from "@/components/custom/feature/dashboard/PeriodSelector";

export default function CustomerTopProductsCard({
  storageKey = "customer-dash-top-products-period",
}) {
  const t = useTranslations("dashboard");
  const [period, setPeriod, hydrated] = useStoredPeriod(storageKey);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getCustomerDashboardTopProducts(period);
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.products ?? res?.data ?? [];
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
  }, [period, hydrated]);

  const maxQty = Math.max(...items.map((it) => Number(it?.quantity) || 0), 1);

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("customerTopProducts.title")}
        </h2>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-8 text-center text-sm text-danger">{t("error")}</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, idx) => {
            const qty = Number(item?.quantity) || 0;
            const spent = Number(item?.totalSpent ?? 0);
            const pct = Math.round((qty / maxQty) * 100);
            return (
              <li key={item?.productId ?? idx} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-semibold text-foreground">
                    {idx + 1}. {item?.productName ?? item?.productId}
                  </span>
                  <span className="shrink-0 font-bold text-secondary">
                    {qty.toLocaleString()} {t("customerTopProducts.units")} ·{" "}
                    {spent.toLocaleString()} DZD
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
