"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getDashboardSelledQuantity } from "@/lib/api/dashboard";
import { formatDate } from "@/lib/helper";

export default function SelledQuantityChart() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [items, setItems] = useState([]);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError(false);
      try {
        const res = await getDashboardSelledQuantity();
        const list = Array.isArray(res) ? res : res?.items ?? res?.data ?? [];
        if (!active) return;
        setItems(list.map((it) => ({ ...it, quantity: Number(it?.quantity) || 0 })));
        setTotalQuantity(Number(res?.totalQuantity ?? list.reduce((sum, it) => sum + (Number(it?.quantity) || 0), 0)));
      } catch { if (active) setError(true); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, []);

  const dateLabel = (date) => formatDate(date, locale);
  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("selledQuantity.title")}</p><h2 className="mt-1 text-lg font-bold text-foreground">{t("selledQuantity.title")}</h2></div>
        <div className="rounded-xl border border-border bg-surface-muted px-3.5 py-2"><span className="text-xs text-muted-foreground">{t("selledQuantity.total")}</span><p className="mt-0.5 text-sm font-bold text-foreground">{totalQuantity.toLocaleString()} {t("selledQuantity.units")}</p></div>
      </div>
      {loading ? <p className="py-16 text-center text-sm text-muted-foreground">{t("loading")}</p> : error ? <p className="py-16 text-center text-sm text-danger">{t("error")}</p> : items.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">{t("empty")}</p> : (
        <div className="h-64 w-full" dir="ltr"><ResponsiveContainer width="100%" height="100%"><AreaChart data={items} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs><linearGradient id="soldQuantityFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0.03} /></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 5" />
          <XAxis dataKey="date" tickFormatter={dateLabel} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} minTickGap={28} />
          <YAxis tickLine={false} axisLine={false} width={42} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
          <Tooltip labelFormatter={dateLabel} formatter={(value) => [`${Number(value).toLocaleString()} ${t("selledQuantity.units")}`, t("selledQuantity.title")]} cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" }} />
          <Area type="monotone" dataKey="quantity" stroke="var(--primary-hover)" strokeWidth={3} fill="url(#soldQuantityFill)" activeDot={{ r: 5, fill: "var(--primary-hover)", stroke: "var(--surface)", strokeWidth: 2 }} dot={false} />
        </AreaChart></ResponsiveContainer></div>
      )}
    </section>
  );
}
