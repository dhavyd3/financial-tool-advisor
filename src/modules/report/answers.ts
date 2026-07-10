import type { Template } from "@/modules/templates/schema";
import type { Answers } from "@/modules/scoring/engine";

/**
 * ============================================================================
 * READABLE ANSWERS
 * ============================================================================
 * Assessment answers are stored compactly as { questionId: optionId } (e.g.
 * { q_savings: "s2" }). That is efficient but unreadable to a human. This module
 * turns those codes back into the words the user actually saw ("3–6 months")
 * using the template — so the leads dashboard and the CSV export show plain
 * language, never internal ids. Pure + side-effect free, hence easy to test.
 * ============================================================================
 */

export interface ReadableAnswer {
  questionId: string;
  /** The question prompt exactly as shown to the user. */
  prompt: string;
  /** Short label for the question's pillar (e.g. "Savings") — handy column head. */
  pillar: string;
  /** The chosen option's human label, or null if unanswered / unknown id. */
  answer: string | null;
  /** Points the chosen option was worth, or null. */
  points: number | null;
}

/**
 * Translate a stored answer map into readable rows, ordered by the template's
 * question order so columns stay stable across records.
 */
export function readableAnswers(
  template: Template,
  answers: Answers,
): ReadableAnswer[] {
  const pillarName = new Map(template.pillars.map((p) => [p.id, p.name]));

  return template.questions.map((q) => {
    const chosenId = answers[q.id];
    const option = chosenId
      ? q.options.find((o) => o.id === chosenId)
      : undefined;
    return {
      questionId: q.id,
      prompt: q.prompt,
      pillar: pillarName.get(q.pillarId) ?? q.pillarId,
      answer: option ? option.label : null,
      points: option ? option.points : null,
    };
  });
}
