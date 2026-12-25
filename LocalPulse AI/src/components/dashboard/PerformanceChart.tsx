"use client";

import { CHART_DATA } from "@/lib/mock-data";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export function PerformanceChart() {
  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Performance Trend</h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={CHART_DATA}>
            <CartesianGrid stroke="#3D2C00" strokeDasharray="3 3" />
            <XAxis dataKey="week" stroke="#9A7A40" fontSize={11} />
            <YAxis stroke="#9A7A40" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#231800",
                border: "1px solid #3D2C00",
                borderRadius: "8px",
                color: "#FFF5E0",
              }}
            />
            <Line type="monotone" dataKey="views" stroke="#FFA500" strokeWidth={2} dot={{ fill: "#FFA500", r: 3 }} name="Profile Views" />
            <Line type="monotone" dataKey="reach" stroke="#E69400" strokeWidth={2} dot={{ fill: "#E69400", r: 3 }} name="Social Reach" />
            <Line type="monotone" dataKey="calls" stroke="#9A7A40" strokeWidth={2} dot={{ fill: "#9A7A40", r: 3 }} name="Calls" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
