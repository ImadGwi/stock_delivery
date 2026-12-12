"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { getDashboardLowStock } from "@/lib/api/dashboard";

export default function LowStockAlertCard() {
  const t = useTranslations("dashboard");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getDashboardLowStock();
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.products ?? res?.data ?? [];
        setItems(list.slice(0, 6));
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
  }, []);

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle size={18} className="text-warning" />
        <h2 className="text-base font-bold text-foreground">
          {t("lowStock.title")}
        </h2>
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-6 text-center text-sm text-danger">{t("error")}</p>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item, idx) => {
            const qty = Number(item?.quantity ?? 0);
            const isCritical = qty <= 5;
            return (
              <li
                key={item?.productId ?? idx}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="truncate font-medium text-foreground">
                  {item?.productName ?? item?.productId}
                </span>
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                    isCritical
                      ? "bg-danger-surface text-danger"
                      : "bg-surface-muted text-warning"
                  }`}
                >
                  {qty} {t("lowStock.remaining")}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
