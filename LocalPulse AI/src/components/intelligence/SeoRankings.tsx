"use client";

import { useEffect, useState } from "react";
import { RANKING_HISTORY } from "@/lib/mock-data";
import type { RankingTerm } from "@/types";
import { TrendingDown, TrendingUp, Minus, ArrowRight } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

export function SeoRankings() {
  const [rankings, setRankings] = useState<RankingTerm[]>([]);

  useEffect(() => {
    fetch("/api/intelligence")
      .then((r) => r.json())
      .then((data) => {
        if (data.rankings) setRankings(data.rankings);
      })
      .catch(() => setRankings([]));
  }, []);

  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Your Local SEO</h2>
      <p className="mt-1 text-sm text-muted">Google ranking for top search terms in your area</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="pb-2 pr-4">Search Term</th>
              <th className="pb-2 pr-4">Rank</th>
              <th className="pb-2 pr-4">Change</th>
              <th className="pb-2">Trend</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((term) => {
              const Icon = trendIcons[term.trend];
              const diff = term.previous_rank - term.current_rank;
              return (
                <tr key={term.term} className="border-b border-border/50">
                  <td className="py-2.5 pr-4 text-text">{term.term}</td>
                  <td className="py-2.5 pr-4">
                    <span className="font-display font-semibold text-amber">#{term.current_rank}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-muted">
                    was #{term.previous_rank}
                    {diff !== 0 && (
                      <span className={diff > 0 ? " text-amber" : " text-muted"}>
                        {" "}({diff > 0 ? "+" : ""}{diff})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <Icon size={14} className={term.trend === "up" ? "text-amber" : term.trend === "down" ? "text-muted" : "text-border"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 h-40">
        <p className="mb-2 text-xs text-muted">&ldquo;Italian restaurant Portland&rdquo; ranking over time</p>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={RANKING_HISTORY}>
            <CartesianGrid stroke="#3D2C00" strokeDasharray="3 3" />
            <XAxis dataKey="date" stroke="#9A7A40" fontSize={10} />
            <YAxis reversed domain={[1, 10]} stroke="#9A7A40" fontSize={10} />
            <Tooltip
              contentStyle={{ backgroundColor: "#231800", border: "1px solid #3D2C00", borderRadius: "8px", color: "#FFF5E0" }}
            />
            <Line type="monotone" dataKey="rank" stroke="#FFA500" strokeWidth={2} dot={{ fill: "#FFA500", r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <button className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber hover:text-amber-hover">
        Improve ranking <ArrowRight size={12} />
      </button>
    </div>
  );
}
