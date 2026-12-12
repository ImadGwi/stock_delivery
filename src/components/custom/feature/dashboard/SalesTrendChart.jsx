"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getDashboardSalesTrend } from "@/lib/api/dashboard";
import { formatDate } from "@/lib/helper";
import PeriodSelector, {
  useStoredPeriod,
} from "@/components/custom/feature/dashboard/PeriodSelector";

const SVG_W = 640;
const SVG_H = 210;
const PAD = { top: 18, right: 16, bottom: 28, left: 56 };

export default function SalesTrendChart({
  storageKey = "dash-sales-trend-period",
}) {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [period, setPeriod, hydrated] = useStoredPeriod(storageKey);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getDashboardSalesTrend(period);
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.data ?? [];
        setItems(list);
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

  const chart = useMemo(() => {
    if (items.length === 0) return null;
    const allVals = items.flatMap((it) => [
      Number(it?.totalBuy) || 0,
      Number(it?.totalSell) || 0,
      Number(it?.revenue ?? (Number(it?.totalSell) || 0) - (Number(it?.totalBuy) || 0)),
    ]);
    const minVal = Math.min(0, ...allVals);
    const maxVal = Math.max(...allVals, 1);
    const span = maxVal - minVal || 1;
    const plotW = SVG_W - PAD.left - PAD.right;
    const plotH = SVG_H - PAD.top - PAD.bottom;

    const coords = items.map((it, idx) => {
      const x =
        items.length === 1
          ? PAD.left + plotW / 2
          : PAD.left + (idx / (items.length - 1)) * plotW;
      const buy = Number(it?.totalBuy) || 0;
      const sell = Number(it?.totalSell) || 0;
      const rev =
        it?.revenue !== undefined && it?.revenue !== null
          ? Number(it.revenue)
          : sell - buy;
      const toY = (v) => PAD.top + plotH - ((v - minVal) / span) * plotH;
      return {
        x,
        yBuy: toY(buy),
        ySell: toY(sell),
        yRev: toY(rev),
        buy,
        sell,
        rev,
        date: it?.date,
      };
    });

    const buildPath = (key) =>
      coords.map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c[key]}`).join(" ");

    return {
      coords,
      buyPath: buildPath("yBuy"),
      sellPath: buildPath("ySell"),
      revPath: buildPath("yRev"),
      minVal,
      maxVal,
      plotH,
    };
  }, [items]);

  const hovered = hoveredIdx !== null && chart ? chart.coords[hoveredIdx] : null;

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("salesTrend.title")}
        </h2>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-danger">{t("error")}</p>
      ) : !chart ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
              <span className="font-medium text-foreground">{t("salesTrend.sell")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-warning" />
              <span className="font-medium text-foreground">{t("salesTrend.buy")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-success" />
              <span className="font-medium text-foreground">{t("salesTrend.revenue")}</span>
            </div>
            {hovered && (
              <div className="ms-auto rounded-lg border border-border bg-surface-muted px-3 py-1 font-medium text-foreground">
                {formatDate(hovered.date, locale)} · {t("salesTrend.sell")}:{" "}
                <span className="font-bold">{hovered.sell.toLocaleString()}</span> ·{" "}
                {t("salesTrend.revenue")}:{" "}
                <span className="font-bold text-success">{hovered.rev.toLocaleString()}</span> DZD
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto" dir="ltr">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="h-52 w-full min-w-[420px]"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {[0, 0.5, 1].map((ratio) => {
                const y = PAD.top + chart.plotH * ratio;
                const val = Math.round(
                  chart.maxVal - ratio * (chart.maxVal - chart.minVal)
                );
                return (
                  <g key={ratio}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={SVG_W - PAD.right}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--muted-foreground)"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              <path
                d={chart.buyPath}
                fill="none"
                stroke="var(--warning)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={chart.sellPath}
                fill="none"
                stroke="var(--secondary)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={chart.revPath}
                fill="none"
                stroke="var(--success)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {chart.coords.map((pt, idx) => {
                const showLabel =
                  idx === 0 ||
                  idx === chart.coords.length - 1 ||
                  idx % Math.max(1, Math.floor(chart.coords.length / 5)) === 0;
                return (
                  <g key={(pt.date ?? "") + idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.ySell}
                      r={hoveredIdx === idx ? 5 : 3}
                      fill="var(--secondary)"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.yRev}
                      r={hoveredIdx === idx ? 5 : 3}
                      fill="var(--success)"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={SVG_H - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--muted-foreground)"
                      >
                        {formatDate(pt.date, locale)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}
