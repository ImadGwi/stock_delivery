"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  PRODUCT_HISTORY_PERIODS,
  getProductPriceHistory,
} from "@/lib/api/product";
import { formatDate } from "@/lib/helper";

const SVG_WIDTH = 640;
const SVG_HEIGHT = 220;
const PAD = { top: 20, right: 20, bottom: 32, left: 56 };

export default function ProductPriceHistory({ productId }) {
  const t = useTranslations("productHistory");
  const locale = useLocale();

  const [period, setPeriod] = useState(PRODUCT_HISTORY_PERIODS[0]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!productId) return;
      setLoading(true);
      try {
        const res = await getProductPriceHistory(productId, period);
        if (!active) return;
        setHistory(Array.isArray(res?.history) ? res.history : []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [productId, period]);

  const chart = useMemo(() => {
    if (history.length === 0) return null;
    const allPrices = history.flatMap((pt) => [
      Number(pt.buyPrice) || 0,
      Number(pt.sellPrice) || 0,
    ]);
    const minVal = Math.min(...allPrices);
    const maxVal = Math.max(...allPrices);
    const span = maxVal - minVal || 1;
    const plotW = SVG_WIDTH - PAD.left - PAD.right;
    const plotH = SVG_HEIGHT - PAD.top - PAD.bottom;

    const coords = history.map((pt, idx) => {
      const x =
        history.length === 1
          ? PAD.left + plotW / 2
          : PAD.left + (idx / (history.length - 1)) * plotW;
      const buyPrice = Number(pt.buyPrice) || 0;
      const sellPrice = Number(pt.sellPrice) || 0;
      const yBuy = PAD.top + plotH - ((buyPrice - minVal) / span) * plotH;
      const ySell = PAD.top + plotH - ((sellPrice - minVal) / span) * plotH;
      return {
        x,
        yBuy,
        ySell,
        buyPrice,
        sellPrice,
        date: pt.date,
      };
    });

    const buyPath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.yBuy}`)
      .join(" ");
    const sellPath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.ySell}`)
      .join(" ");

    return {
      coords,
      buyPath,
      sellPath,
      minVal,
      maxVal,
      plotH,
    };
  }, [history]);

  const hovered = hoveredIdx !== null && chart ? chart.coords[hoveredIdx] : null;

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-bold text-foreground">{t("priceTitle")}</h3>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
          {PRODUCT_HISTORY_PERIODS.map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("months", { count: p })}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : !chart ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
              <span className="font-medium text-foreground">{t("buyPrice")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
              <span className="font-medium text-foreground">{t("sellPrice")}</span>
            </div>
            {hovered && (
              <div className="ms-auto rounded-lg border border-border bg-surface px-3 py-1.5 font-medium text-foreground">
                {formatDate(hovered.date, locale)} · {t("buyPrice")}:{" "}
                <span className="font-bold">{hovered.buyPrice.toLocaleString()}</span> ·{" "}
                {t("sellPrice")}:{" "}
                <span className="font-bold">{hovered.sellPrice.toLocaleString()}</span> DZD
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto" dir="ltr">
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="h-56 w-full min-w-[420px]"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Horizontal grid lines */}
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
                      x2={SVG_WIDTH - PAD.right}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--muted-foreground)"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Buy & Sell Lines */}
              <path
                d={chart.buyPath}
                fill="none"
                stroke="var(--secondary)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={chart.sellPath}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Points + X labels */}
              {chart.coords.map((pt, idx) => {
                const showLabel =
                  idx === 0 ||
                  idx === chart.coords.length - 1 ||
                  idx % Math.max(1, Math.floor(chart.coords.length / 5)) === 0;
                const isHovered = hoveredIdx === idx;
                return (
                  <g key={pt.date + idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.yBuy}
                      r={isHovered ? 5.5 : 3.5}
                      fill="var(--secondary)"
                      stroke="var(--surface)"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.ySell}
                      r={isHovered ? 5.5 : 3.5}
                      fill="var(--accent)"
                      stroke="var(--surface)"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={SVG_HEIGHT - 8}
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
