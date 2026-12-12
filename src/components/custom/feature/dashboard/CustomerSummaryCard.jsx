"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { FileText, Package, Wallet } from "lucide-react";
import { getCustomerDashboardSummary } from "@/lib/api/dashboard";
import PeriodSelector, {
  useStoredPeriod,
} from "@/components/custom/feature/dashboard/PeriodSelector";

export default function CustomerSummaryCard({
  storageKey = "customer-dash-summary-period",
}) {
  const t = useTranslations("dashboard");
  const [period, setPeriod, hydrated] = useStoredPeriod(storageKey);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getCustomerDashboardSummary(period);
        if (!active) return;
        setData(res);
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

  const totalSpent = Number(data?.totalSpent ?? 0);
  const totalQuantity = Number(data?.totalQuantity ?? 0);
  const totalInvoices = Number(data?.totalInvoices ?? 0);

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("customerSummary.title")}
        </h2>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {loading ? (
        <p className="py-6 text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-6 text-sm text-danger">{t("error")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-primary/40 bg-primary/15 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {t("customerSummary.totalSpent")}
              </span>
              <Wallet size={16} className="text-secondary" />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">
              {totalSpent.toLocaleString()}{" "}
              <span className="text-sm font-medium text-muted-foreground">DZD</span>
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface-muted p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("customerSummary.totalQuantity")}
              </span>
              <Package size={16} className="text-accent" />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">
              {totalQuantity.toLocaleString()}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                {t("customerSummary.units")}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface-muted p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("customerSummary.totalInvoices")}
              </span>
              <FileText size={16} className="text-secondary" />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">
              {totalInvoices.toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
