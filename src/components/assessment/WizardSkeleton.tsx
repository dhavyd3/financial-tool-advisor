"use client";

import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

import { GraphicsCard } from "@/components/ui/GraphicsCard";

/** Skeleton shaped like a question card: title + four option pills. */
export function WizardSkeleton() {
  return (
    <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
      <Stack sx={{ gap: 1 }}>
        <Skeleton variant="text" width="55%" height={38} />
        <Skeleton variant="text" width="80%" height={24} />
      </Stack>
      <Stack sx={{ gap: 1.5, mt: 3 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rounded" height={52} sx={{ borderRadius: 100 }} />
        ))}
      </Stack>
    </GraphicsCard>
  );
}
