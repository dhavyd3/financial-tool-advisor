"use client";

import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";

/**
 * Animated score reveal: a count-up from 0 to the score, inside a circular
 * progress ring that draws itself to the score, tinted by the zone colour.
 */
export function ScoreReveal({
  score,
  zoneName,
  zoneColor,
}: {
  score: number;
  zoneName: string;
  zoneColor: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, score, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [score]);

  const R = 84;
  const CIRC = 2 * Math.PI * R;
  const pct = Math.max(0, Math.min(1, score / 100));

  return (
    <div className="relative mx-auto h-56 w-56">
      <svg viewBox="0 0 200 200" className="h-56 w-56 -rotate-90">
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
        />
        <motion.circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={zoneColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: CIRC * (1 - pct) }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 10px ${zoneColor}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-6xl font-bold tabular-nums text-gold">
          {display}
        </span>
        <span className="text-sm text-muted">out of 100</span>
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="mt-2 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: `${zoneColor}22`, color: zoneColor }}
        >
          {zoneName}
        </motion.span>
      </div>
    </div>
  );
}
