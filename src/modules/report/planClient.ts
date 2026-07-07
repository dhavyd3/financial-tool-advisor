import type { ImprovementPlan } from "./plan";

/** Client helper: fetch the improvement plan for an assessment from /api/plan. */
export async function fetchPlan(assessmentId: string): Promise<ImprovementPlan> {
  const res = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assessmentId }),
  });
  if (!res.ok) throw new Error(`plan failed: ${res.status}`);
  return (await res.json()) as ImprovementPlan;
}
