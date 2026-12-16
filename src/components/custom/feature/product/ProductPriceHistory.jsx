"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  const [priceType, setPriceType] = useState("sell");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Component-scoped cache: switching between "buy" and "sell" (or periods)
  // reuses stored responses until this component unmounts (changing page refetches).
  const cacheRef = useRef({});

  useEffect(() => {
    cacheRef.current = {};
  }, [productId]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!productId) return;
      const cacheKey = `${period}-${priceType}`;
      if (cacheRef.current[cacheKey]) {
        setHistory(cacheRef.current[cacheKey]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await getProductPriceHistory(productId, period, priceType);
        if (!active) return;
        const list = Array.isArray(res?.history) ? res.history : [];
        cacheRef.current[cacheKey] = list;
        setHistory(list);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [productId, period, priceType]);

  const chart = useMemo(() => {
    if (history.length === 0) return null;
    const values = history.map((pt) =>
      Number(
        pt?.price ??
          (priceType === "buy" ? pt?.buyPrice : pt?.sellPrice) ??
          0
      )
    );
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const span = maxVal - minVal || 1;
    const plotW = SVG_WIDTH - PAD.left - PAD.right;
    const plotH = SVG_HEIGHT - PAD.top - PAD.bottom;

    const coords = history.map((pt, idx) => {
      const x =
        history.length === 1
          ? PAD.left + plotW / 2
          : PAD.left + (idx / (history.length - 1)) * plotW;
      const price = values[idx];
      const y = PAD.top + plotH - ((price - minVal) / span) * plotH;
      return { x, y, price, date: pt?.date };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`)
      .join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${
      PAD.top + plotH
    } L ${coords[0].x} ${PAD.top + plotH} Z`;

    return {
      coords,
      linePath,
      areaPath,
      minVal,
      maxVal,
      latestVal: values[values.length - 1],
      plotH,
    };
  }, [history, priceType]);

  const hovered = hoveredIdx !== null && chart ? chart.coords[hoveredIdx] : null;
  const lineColor = priceType === "buy" ? "var(--secondary)" : "var(--accent)";

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-bold text-foreground">{t("priceTitle")}</h3>

        <div className="flex flex-wrap items-center gap-2">
          {/* Buy / Sell switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => setPriceType("sell")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                priceType === "sell"
                  ? "bg-secondary text-secondary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("sellPrice")}
            </button>
            <button
              type="button"
              onClick={() => setPriceType("buy")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                priceType === "buy"
                  ? "bg-secondary text-secondary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("buyPrice")}
            </button>
          </div>

          {/* Period selector */}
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
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t("loading")}</p>
      ) : !chart ? (
        <p className="py-12 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs">
            <div className="rounded-lg bg-surface-muted px-3 py-1.5">
              <span className="text-muted-foreground">{t("min")}: </span>
              <span className="font-bold text-foreground">
                {chart.minVal.toLocaleString()} DZD
              </span>
            </div>
            <div className="rounded-lg bg-surface-muted px-3 py-1.5">
              <span className="text-muted-foreground">{t("max")}: </span>
              <span className="font-bold text-foreground">
                {chart.maxVal.toLocaleString()} DZD
              </span>
            </div>
            <div className="rounded-lg bg-surface-muted px-3 py-1.5">
              <span className="text-muted-foreground">{t("latest")}: </span>
              <span className="font-bold text-foreground">
                {chart.latestVal.toLocaleString()} DZD
              </span>
            </div>
            {hovered && (
              <div className="ms-auto rounded-lg border border-border bg-surface px-3 py-1.5 font-medium text-foreground">
                {formatDate(hovered.date, locale)} ·{" "}
                {priceType === "buy" ? t("buyPrice") : t("sellPrice")}:{" "}
                <span className="font-bold">
                  {hovered.price.toLocaleString()} DZD
                </span>
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto" dir="ltr">
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="h-56 w-full min-w-[420px]"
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

              <path d={chart.areaPath} fill={lineColor} fillOpacity="0.14" />
              <path
                d={chart.linePath}
                fill="none"
                stroke={lineColor}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {chart.coords.map((pt, idx) => {
                const showLabel =
                  idx === 0 ||
                  idx === chart.coords.length - 1 ||
                  idx % Math.max(1, Math.floor(chart.coords.length / 5)) === 0;
                const isHovered = hoveredIdx === idx;
                return (
                  <g key={(pt.date ?? "") + idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 3.5}
                      fill={lineColor}
                      stroke="var(--surface)"
                      strokeWidth="2"
                      className="cursor-pointer transition-all"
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
