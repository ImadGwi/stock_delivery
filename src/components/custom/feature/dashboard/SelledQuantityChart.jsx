"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getDashboardSelledQuantity } from "@/lib/api/dashboard";
import { formatDate } from "@/lib/helper";

const SVG_W = 640;
const SVG_H = 210;
const PAD = { top: 18, right: 16, bottom: 28, left: 44 };

export default function SelledQuantityChart() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [items, setItems] = useState([]);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await getDashboardSelledQuantity();
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.data ?? [];
        setItems(list);
        const computedTotal = list.reduce(
          (sum, it) => sum + (Number(it?.quantity) || 0),
          0
        );
        setTotalQuantity(Number(res?.totalQuantity ?? computedTotal));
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

  const chart = useMemo(() => {
    if (items.length === 0) return null;
    const maxVal = Math.max(...items.map((it) => Number(it?.quantity) || 0), 1);
    const plotW = SVG_W - PAD.left - PAD.right;
    const plotH = SVG_H - PAD.top - PAD.bottom;
    const barGap = 4;
    const barW = Math.max(4, plotW / items.length - barGap);

    const bars = items.map((it, idx) => {
      const qty = Number(it?.quantity) || 0;
      const h = (qty / maxVal) * plotH;
      const x = PAD.left + idx * (plotW / items.length) + barGap / 2;
      const y = PAD.top + plotH - h;
      return { x, y, w: barW, h, qty, date: it?.date };
    });

    return { bars, maxVal, plotH };
  }, [items]);

  const hovered = hoveredIdx !== null && chart ? chart.bars[hoveredIdx] : null;

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          {t("selledQuantity.title")}
        </h2>
        <div className="rounded-xl bg-surface-muted px-3 py-1.5 text-xs">
          <span className="text-muted-foreground">{t("selledQuantity.total")}: </span>
          <span className="font-bold text-foreground">
            {totalQuantity.toLocaleString()} {t("selledQuantity.units")}
          </span>
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : error ? (
        <p className="py-10 text-center text-sm text-danger">{t("error")}</p>
      ) : !chart ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <div className="mb-2 h-6 text-xs">
            {hovered && (
              <span className="inline-block rounded-lg border border-border bg-surface-muted px-2.5 py-1 font-medium text-foreground">
                {formatDate(hovered.date, locale)} ·{" "}
                <span className="font-bold">{hovered.qty}</span>{" "}
                {t("selledQuantity.units")}
              </span>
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
                const val = Math.round(chart.maxVal * (1 - ratio));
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

              {chart.bars.map((bar, idx) => {
                const isHovered = hoveredIdx === idx;
                const showLabel =
                  idx === 0 ||
                  idx === chart.bars.length - 1 ||
                  idx % Math.max(1, Math.floor(chart.bars.length / 5)) === 0;
                return (
                  <g key={(bar.date ?? "") + idx}>
                    <rect
                      x={bar.x}
                      y={bar.y}
                      width={bar.w}
                      height={Math.max(2, bar.h)}
                      rx="3"
                      fill={isHovered ? "var(--accent)" : "var(--secondary)"}
                      className="cursor-pointer transition-colors"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    {showLabel && (
                      <text
                        x={bar.x + bar.w / 2}
                        y={SVG_H - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--muted-foreground)"
                      >
                        {formatDate(bar.date, locale)}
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
