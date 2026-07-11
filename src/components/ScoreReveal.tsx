"use client";

import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { withAlpha } from "@/lib/colorUtils";

/**
 * Animated score reveal: a count-up from 0 to the score, inside a circular
 * progress ring that draws itself to the score, tinted by the zone colour
 * (a theme CSS variable, so it adapts to light/dark).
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
    <Box sx={{ position: "relative", mx: "auto", width: 224, height: 224 }}>
      <Box
        component="svg"
        viewBox="0 0 200 200"
        sx={{ width: 224, height: 224, transform: "rotate(-90deg)" }}
      >
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="var(--palette-grey-300)"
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
          style={{ filter: `drop-shadow(0 0 10px ${withAlpha(zoneColor, 0.4)})` }}
        />
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography
          component="span"
          sx={{
            fontFamily: "var(--font-archivo), sans-serif",
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            color: "text.primary",
          }}
        >
          {display}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          out of 100
        </Typography>
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          style={{
            marginTop: 8,
            borderRadius: 100,
            padding: "4px 12px",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "var(--font-figtree), sans-serif",
            backgroundColor: withAlpha(zoneColor, 0.14),
            color: zoneColor,
          }}
        >
          {zoneName}
        </motion.span>
      </Box>
    </Box>
  );
}
