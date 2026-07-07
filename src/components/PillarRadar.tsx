"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import type { RadarDatum } from "@/modules/report/radar";

/**
 * The 5-pillar radar, fully re-themed to the cosmic-glass palette (no default
 * Recharts styling). It draws itself in via Recharts' built-in animation.
 */
export function PillarRadar({ data }: { data: RadarDatum[] }) {
  return (
    <div className="h-72 w-full lg:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="70%">
          <defs>
            <linearGradient id="wc-radar-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.65} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <PolarGrid stroke="rgba(255,255,255,0.10)" />
          <PolarAngleAxis
            dataKey="pillar"
            tick={{ fill: "#A1A1AA", fontSize: 12 }}
          />
          <PolarRadiusAxis
            domain={[0, 20]}
            tick={false}
            axisLine={false}
            tickCount={5}
          />
          <Radar
            dataKey="value"
            stroke="#A78BFA"
            strokeWidth={2}
            fill="url(#wc-radar-fill)"
            fillOpacity={1}
            isAnimationActive
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
