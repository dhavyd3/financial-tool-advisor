"use client";

import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

/** "Q n / total" label + determinate pill progress bar. */
export function ProgressHeader({
  current,
  answered,
  total,
}: {
  /** 1-based question number being shown. */
  current: number;
  /** How many questions have been answered so far. */
  answered: number;
  total: number;
}) {
  return (
    <Stack sx={{ gap: 1, mb: 2.5 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="caption2" sx={{ color: "text.secondary" }}>
          Question {Math.min(current, total)} of {total}
        </Typography>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {Math.round((answered / total) * 100)}%
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={(answered / total) * 100}
        sx={{
          height: 8,
          borderRadius: 100,
          bgcolor: "grey.300",
          "& .MuiLinearProgress-bar": { borderRadius: 100 },
        }}
      />
    </Stack>
  );
}
