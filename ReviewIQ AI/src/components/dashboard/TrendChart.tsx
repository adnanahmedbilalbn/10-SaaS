"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { ChartDataPoint } from "@/types";

export function TrendChart({ data }: { data: ChartDataPoint[] }) {
  return (
    <div className="card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text">Rating & Sentiment Over Time</h3>
          <p className="text-xs text-muted">12-month trend with version release markers</p>
        </div>
        <div className="flex gap-4 text-xs">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-coral" /> Rating</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-positive" /> Sentiment</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid stroke="#152840" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#5A7A9A" fontSize={11} />
          <YAxis yAxisId="rating" domain={[3.5, 5]} stroke="#5A7A9A" fontSize={11} />
          <YAxis yAxisId="sentiment" orientation="right" domain={[50, 100]} stroke="#5A7A9A" fontSize={11} />
          <Tooltip
            contentStyle={{ background: "#0A1929", border: "1px solid #152840", borderRadius: 8 }}
            labelStyle={{ color: "#E8F0F8" }}
          />
          <ReferenceLine x="2026-03" yAxisId="rating" stroke="#4ECDC4" strokeDasharray="4" label={{ value: "v2.0", fill: "#4ECDC4", fontSize: 10 }} />
          <ReferenceLine x="2026-05" yAxisId="rating" stroke="#FF6B6B" strokeDasharray="4" label={{ value: "v2.1", fill: "#FF6B6B", fontSize: 10 }} />
          <Line yAxisId="rating" type="monotone" dataKey="rating" stroke="#FF6B6B" strokeWidth={2} dot={false} />
          <Line yAxisId="sentiment" type="monotone" dataKey="sentiment" stroke="#4ECDC4" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-3 text-xs text-coral">
        Rating dropped in June — v2.1 was released 2 days prior
      </p>
    </div>
  );
}
