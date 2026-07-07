import type { Question, Template, Zone } from "@/modules/templates/schema";

/**
 * ============================================================================
 * DETERMINISTIC SCORING ENGINE
 * ============================================================================
 * Pure, side-effect-free, LLM-free. Given a template + the user's chosen option
 * ids, it produces per-pillar scores (0..max), a 0..100 total, and the matching
 * zone. The LLM is NEVER used here — it only narrates the improvement plan
 * later. This function is the single source of truth for the persisted score;
 * the server recomputes it and never trusts a score sent by the client.
 * ============================================================================
 */

/** Map of questionId -> chosen optionId. */
export type Answers = Record<string, string>;

export interface ScoreResult {
  /** pillarId -> points (0..pillar.max). */
  pillarScores: Record<string, number>;
  /** Sum of pillar scores, 0..100. */
  totalScore: number;
  /** The zone whose [min,max] contains totalScore. */
  zone: Zone;
}

/**
 * Score an assessment. Unanswered or unknown selections simply contribute 0,
 * so partial answer sets never throw (they just score lower).
 */
export function scoreAssessment(template: Template, answers: Answers): ScoreResult {
  const pillarScores: Record<string, number> = {};
  for (const pillar of template.pillars) pillarScores[pillar.id] = 0;

  for (const question of template.questions) {
    const chosenId = answers[question.id];
    if (!chosenId) continue; // unanswered -> 0

    const option = question.options.find((o) => o.id === chosenId);
    if (!option) continue; // unknown option id -> 0

    const pillar = template.pillars.find((p) => p.id === question.pillarId);
    if (!pillar) continue; // defensive; loader guarantees this won't happen

    // Accumulate, clamped to the pillar's cap so a pillar can't exceed 20.
    pillarScores[question.pillarId] = Math.min(
      pillar.max,
      pillarScores[question.pillarId] + option.points,
    );
  }

  const totalScore = Object.values(pillarScores).reduce((sum, v) => sum + v, 0);
  const zone = resolveZone(template, totalScore);

  return { pillarScores, totalScore, zone };
}

/** Find the zone band containing `total`, clamping to the nearest edge band. */
export function resolveZone(template: Template, total: number): Zone {
  const match = template.zones.find((z) => total >= z.min && total <= z.max);
  if (match) return match;

  const sorted = [...template.zones].sort((a, b) => a.min - b.min);
  return total < sorted[0].min ? sorted[0] : sorted[sorted.length - 1];
}

/**
 * Pick the config-driven micro-reaction for a chosen option, by points band.
 * Used by the chat flow to show the one-line reaction bubble between questions.
 * The copy lives entirely in the template, never in the UI.
 */
export function pickReaction(question: Question, optionId: string): string {
  const option = question.options.find((o) => o.id === optionId);
  const points = option?.points ?? 0;
  const bands = [...question.reactions].sort((a, b) => a.maxPoints - b.maxPoints);
  const band = bands.find((r) => points <= r.maxPoints) ?? bands[bands.length - 1];
  return band.text;
}

/**
 * Rank pillars by how far below full they are (largest gap first). Drives both
 * the deterministic plan and the prompt handed to the LLM.
 */
export function rankGaps(
  template: Template,
  pillarScores: Record<string, number>,
): Array<{ pillarId: string; name: string; score: number; max: number; gap: number }> {
  return template.pillars
    .map((p) => {
      const score = pillarScores[p.id] ?? 0;
      return { pillarId: p.id, name: p.name, score, max: p.max, gap: p.max - score };
    })
    .sort((a, b) => b.gap - a.gap);
}
