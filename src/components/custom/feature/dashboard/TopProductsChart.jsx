"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getDashboardTopProducts } from "@/lib/api/dashboard";
import RankedBarChart from "@/components/custom/feature/dashboard/RankedBarChart";
import PeriodSelector, {
  useStoredPeriod,
} from "@/components/custom/feature/dashboard/PeriodSelector";

export default function TopProductsChart({
  storageKey = "dash-top-products-period",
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
        const res = await getDashboardTopProducts(period);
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

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("topProducts.title")}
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
        <RankedBarChart data={items.map((item) => ({ ...item, label: item?.productName ?? item?.productId, key: item?.productId }))} valueKey="quantity" valueLabel={t("topProducts.units")} formatter={(value) => `${Number(value).toLocaleString()} ${t("topProducts.units")}`} />
      )}
    </section>
  );
}
