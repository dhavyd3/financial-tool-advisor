import { rankGaps } from "@/modules/scoring/engine";
import type { Template } from "@/modules/templates/schema";

/**
 * ============================================================================
 * IMPROVEMENT PLAN
 * ============================================================================
 * The plan has two producers that share one shape:
 *   - buildDeterministicPlan(): pure, always available, used as the graceful
 *     fallback when no ANTHROPIC_API_KEY is set (or an AI call fails).
 *   - the /api/plan route: turns the same gaps into an LLM-written narrative.
 * The LLM is used ONLY for this narrative — never for scoring.
 * ============================================================================
 */

export interface PlanStep {
  /** e.g. "Months 1–4 · Savings" */
  title: string;
  /** Pillar this step focuses on. */
  focusPillar: string;
  /** One or two sentences of concrete action. */
  detail: string;
}

export interface ImprovementPlan {
  steps: PlanStep[];
  source: "ai" | "template";
}

const TIMEFRAMES = ["Months 1–4", "Months 5–8", "Months 9–12"];

// Finance-specific fallback copy, keyed by pillar id. A sector template without
// entries here still gets a sensible step from the pillar's own description.
const FINANCE_TIPS: Record<string, string> = {
  savings:
    "Automate a small weekly transfer to a separate savings or mobile-money wallet. Aim first for one month of essential expenses, then keep going.",
  debt: "List every debt smallest-first and clear one completely before the next. Pause new mobile-money loans while you do.",
  protection:
    "Add one affordable layer of cover — a basic health or life plan through your SACCO or an agent — so a single shock can't wipe out your progress.",
  planning:
    "Write down three money goals with dates and the monthly amount each needs. Check them on the same day every month.",
  income:
    "Start one small extra income stream or ask for a pay review, and reinvest a slice of it rather than spending it all.",
};

/** Rank the biggest gaps and turn the top three into a 12-month, 3-step plan. */
export function buildDeterministicPlan(
  template: Template,
  pillarScores: Record<string, number>,
): ImprovementPlan {
  const ranked = rankGaps(template, pillarScores).slice(0, 3);

  const steps: PlanStep[] = ranked.map((g, i) => {
    const pillar = template.pillars.find((p) => p.id === g.pillarId);
    const detail =
      g.gap === 0
        ? `You're already maxed out on ${g.name.toLowerCase()} — protect this strength and keep the habit.`
        : FINANCE_TIPS[g.pillarId] ??
          `Strengthen your ${g.name.toLowerCase()}: ${pillar?.description ?? ""}`;
    return {
      title: `${TIMEFRAMES[i]} · ${g.name}`,
      focusPillar: g.name,
      detail,
    };
  });

  return { steps, source: "template" };
}

/** Structured context handed to the LLM prompt. */
export function planContext(
  template: Template,
  pillarScores: Record<string, number>,
  totalScore: number,
  zoneName: string,
) {
  const ranked = rankGaps(template, pillarScores).slice(0, 3);
  return {
    totalScore,
    zoneName,
    pillars: template.pillars.map((p) => ({
      name: p.name,
      score: pillarScores[p.id] ?? 0,
      max: p.max,
    })),
    topGaps: ranked.map((g) => ({ name: g.name, score: g.score, max: g.max })),
  };
}

/** Best-effort JSON extraction from an LLM response (defensive parsing). */
export function parsePlanSteps(text: string): PlanStep[] | null {
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) return null;
  try {
    const raw = JSON.parse(match[0]) as unknown;
    if (!Array.isArray(raw)) return null;
    const steps = raw
      .map((s) => {
        const o = s as Record<string, unknown>;
        if (
          typeof o.title === "string" &&
          typeof o.focusPillar === "string" &&
          typeof o.detail === "string"
        ) {
          return {
            title: o.title,
            focusPillar: o.focusPillar,
            detail: o.detail,
          } satisfies PlanStep;
        }
        return null;
      })
      .filter((s): s is PlanStep => s !== null);
    return steps.length > 0 ? steps.slice(0, 3) : null;
  } catch {
    return null;
  }
}
