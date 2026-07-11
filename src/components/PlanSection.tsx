"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { fetchPlan } from "@/modules/report/planClient";
import type { ImprovementPlan } from "@/modules/report/plan";
import { GraphicsCard } from "@/components/ui/GraphicsCard";

/**
 * Fetches + renders the improvement plan. Works identically whether the plan
 * came from the LLM or the deterministic fallback — a small tag notes which.
 */
export function PlanSection({
  assessmentId,
  intro,
}: {
  assessmentId: string;
  intro: string;
}) {
  const [plan, setPlan] = useState<ImprovementPlan | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPlan(assessmentId)
      .then((p) => active && setPlan(p))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [assessmentId]);

  return (
    <section>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
      >
        <Typography variant="h5" component="h2">
          Your 12-month plan
        </Typography>
        {plan && (
          <Chip
            variant="outlined"
            label={plan.source === "ai" ? "Personalised" : "Your plan"}
            slotProps={{
              label: { sx: { py: 0.25, px: 1.25, typography: "caption", color: "text.secondary" } },
            }}
            sx={{ bgcolor: "grey.100" }}
          />
        )}
      </Stack>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
        {intro}
      </Typography>

      {!plan && !failed && <PlanSkeleton />}
      {failed && (
        <GraphicsCard sx={{ p: 2.5 }}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            We couldn&apos;t load your plan just now. Refresh to try again.
          </Typography>
        </GraphicsCard>
      )}

      <Stack sx={{ gap: 1.5 }}>
        {plan?.steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.12 }}
          >
            <GraphicsCard sx={{ p: 2.5 }}>
              <Stack direction="row" sx={{ gap: 2 }}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {i + 1}
                </Avatar>
                <Stack sx={{ gap: 0.5 }}>
                  <Typography variant="subtitle1">{step.title}</Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {step.detail}
                  </Typography>
                </Stack>
              </Stack>
            </GraphicsCard>
          </motion.div>
        ))}
      </Stack>
    </section>
  );
}

function PlanSkeleton() {
  return (
    <Stack sx={{ gap: 1.5 }}>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} variant="rounded" height={96} sx={{ borderRadius: 6 }} />
      ))}
    </Stack>
  );
}
