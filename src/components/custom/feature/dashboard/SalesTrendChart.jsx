"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getDashboardSalesTrend } from "@/lib/api/dashboard";
import { formatDate } from "@/lib/helper";
import PeriodSelector, { useStoredPeriod } from "@/components/custom/feature/dashboard/PeriodSelector";

export default function SalesTrendChart({ storageKey = "dash-sales-trend-period" }) {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [period, setPeriod, hydrated] = useStoredPeriod(storageKey);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    async function load() {
      setLoading(true); setError(false);
      try {
        const res = await getDashboardSalesTrend(period);
        if (active) setItems((Array.isArray(res) ? res : res?.items ?? res?.data ?? []).map((it) => ({
          ...it,
          totalBuy: Number(it?.totalBuy) || 0,
          totalSell: Number(it?.totalSell) || 0,
          revenue: Number(it?.revenue ?? ((Number(it?.totalSell) || 0) - (Number(it?.totalBuy) || 0))) || 0,
        })));
      } catch { if (active) setError(true); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [period, hydrated]);

  const dateLabel = (date) => formatDate(date, locale);
  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("salesTrend.title")}</p><h2 className="mt-1 text-lg font-bold text-foreground">{t("salesTrend.sell")}, {t("salesTrend.buy")} &amp; {t("salesTrend.revenue")}</h2></div>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>
      {loading ? <p className="py-16 text-center text-sm text-muted-foreground">{t("loading")}</p> : error ? <p className="py-16 text-center text-sm text-danger">{t("error")}</p> : items.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">{t("empty")}</p> : (
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={items} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="salesSell" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--secondary)" stopOpacity={0.22} /><stop offset="95%" stopColor="var(--secondary)" stopOpacity={0} /></linearGradient>
                <linearGradient id="salesRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--success)" stopOpacity={0.18} /><stop offset="95%" stopColor="var(--success)" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5" />
              <XAxis dataKey="date" tickFormatter={dateLabel} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={28} />
              <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickFormatter={(value) => Number(value).toLocaleString()} />
              <Tooltip labelFormatter={dateLabel} formatter={(value, name) => [`${Number(value).toLocaleString()} DZD`, t(`salesTrend.${name}`)]} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" }} />
              <Legend verticalAlign="top" align="right" height={38} formatter={(value) => t(`salesTrend.${value}`)} />
              <Area type="monotone" dataKey="totalBuy" name="buy" stroke="var(--warning)" strokeWidth={2} fill="transparent" activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="totalSell" name="sell" stroke="var(--secondary)" strokeWidth={2.5} fill="url(#salesSell)" activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="revenue" name="revenue" stroke="var(--success)" strokeWidth={2} fill="url(#salesRevenue)" activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
