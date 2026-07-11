"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import Box from "@mui/material/Box";
import type { RadarDatum } from "@/modules/report/radar";

/**
 * The 5-pillar radar, themed through MUI palette CSS variables so it re-colors
 * instantly when the user toggles light/dark — SVG resolves the vars natively.
 */
export function PillarRadar({ data }: { data: RadarDatum[] }) {
  return (
    <Box sx={{ height: { xs: 288, lg: 320 }, width: 1 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="70%">
          <defs>
            <linearGradient id="wc-radar-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--palette-primary-main)" stopOpacity={0.5} />
              <stop offset="100%" stopColor="var(--palette-primary-main)" stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <PolarGrid stroke="var(--palette-divider)" />
          <PolarAngleAxis
            dataKey="pillar"
            tick={{ fill: "var(--palette-text-secondary)", fontSize: 12 }}
          />
          <PolarRadiusAxis
            domain={[0, 20]}
            tick={false}
            axisLine={false}
            tickCount={5}
          />
          <Radar
            dataKey="value"
            stroke="var(--palette-primary-main)"
            strokeWidth={2}
            fill="url(#wc-radar-fill)"
            fillOpacity={1}
            isAnimationActive
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </RadarChart>
      </ResponsiveContainer>
    </Box>
  );
}
