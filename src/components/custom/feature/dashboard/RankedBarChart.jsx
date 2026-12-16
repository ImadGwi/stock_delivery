"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function RankedBarChart({ data, valueKey, valueLabel, formatter = (value) => Number(value).toLocaleString() }) {
  const rows = data.map((item, index) => ({ ...item, chartName: item.label, chartValue: Number(item[valueKey]) || 0, rank: index + 1 }));
  return (
    <div className="h-64 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 18, left: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="4 5" />
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="rank" width={30} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12, fontWeight: 600 }} />
          <Tooltip cursor={{ fill: "var(--surface-muted)", opacity: 0.65 }} formatter={(value) => [formatter(value), valueLabel]} labelFormatter={(rank) => rows[Number(rank) - 1]?.chartName ?? ""} contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" }} />
          <Bar dataKey="chartValue" fill="var(--primary)" radius={[0, 6, 6, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
      <ol className="mt-2 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {rows.map((row) => <li key={row.key} className="flex min-w-0 items-center gap-2 text-xs"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface-muted font-bold text-muted-foreground">{row.rank}</span><span className="truncate font-medium text-foreground">{row.chartName}</span><span className="ms-auto shrink-0 font-semibold text-muted-foreground">{formatter(row.chartValue)}</span></li>)}
      </ol>
    </div>
  );
}
