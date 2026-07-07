"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchPlan } from "@/modules/report/planClient";
import type { ImprovementPlan } from "@/modules/report/plan";
import { GlassPanel } from "./GlassPanel";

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
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Your 12-month plan</h2>
        {plan && (
          <span className="rounded-full border border-hairline bg-white/5 px-2.5 py-0.5 text-[11px] text-muted">
            {plan.source === "ai" ? "Personalised" : "Your plan"}
          </span>
        )}
      </div>
      <p className="mb-4 text-[13px] leading-relaxed text-muted">{intro}</p>

      {!plan && !failed && <PlanSkeleton />}
      {failed && (
        <GlassPanel className="p-4 text-sm text-muted">
          We couldn&apos;t load your plan just now. Refresh to try again.
        </GlassPanel>
      )}

      <div className="space-y-3">
        {plan?.steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.12 }}
          >
            <GlassPanel className="flex gap-4 p-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-grad font-display text-sm font-bold text-ink">
                {i + 1}
              </div>
              <div>
                <p className="font-display text-[15px] font-medium text-ink">
                  {step.title}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">
                  {step.detail}
                </p>
              </div>
            </GlassPanel>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function PlanSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="glass flex animate-pulse gap-4 rounded-3xl p-4">
          <div className="h-8 w-8 shrink-0 rounded-full bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-white/10" />
            <div className="h-3 w-full rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
