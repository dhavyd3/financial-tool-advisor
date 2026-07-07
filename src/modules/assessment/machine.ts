import { pickReaction } from "@/modules/scoring/engine";
import type { Template } from "@/modules/templates/schema";

/**
 * ============================================================================
 * CHAT STATE — MESSAGE BUILDERS + SEQUENCING HELPERS
 * ============================================================================
 * Pure helpers that turn the config-driven template into the messages of a
 * PERSISTENT chat transcript. The UI (AssessmentClient) owns timers/typing and
 * simply APPENDS what these builders return — messages never get replaced or
 * removed, so the thread accumulates top-to-bottom like WhatsApp.
 *
 * All copy (questions, options, micro-reactions) comes from the template — this
 * module hardcodes none of it, so a new sector template changes the whole quiz.
 * ============================================================================
 */

export type ChatMessage =
  | {
      id: string;
      role: "system";
      variant: "intro" | "question" | "reaction";
      text: string;
    }
  | { id: string; role: "user"; text: string };

let seq = 0;
const newId = () => `m${Date.now().toString(36)}-${seq++}`;

export function introMessage(template: Template): ChatMessage {
  return {
    id: newId(),
    role: "system",
    variant: "intro",
    text: template.intro.subtitle,
  };
}

export function questionMessage(template: Template, index: number): ChatMessage {
  return {
    id: newId(),
    role: "system",
    variant: "question",
    text: template.questions[index].prompt,
  };
}

/** The chosen option's label becomes the user's answer bubble. */
export function userAnswerMessage(
  template: Template,
  index: number,
  optionId: string,
): ChatMessage {
  const option = template.questions[index].options.find(
    (o) => o.id === optionId,
  );
  return { id: newId(), role: "user", text: option?.label ?? "" };
}

/** The one-line micro-reaction shown before the next question (from config). */
export function reactionMessage(
  template: Template,
  index: number,
  optionId: string,
): ChatMessage {
  return {
    id: newId(),
    role: "system",
    variant: "reaction",
    text: pickReaction(template.questions[index], optionId),
  };
}

/** How long the typing indicator shows before a question (falls back to 800ms). */
export function typingDelay(template: Template, index: number): number {
  return template.questions[index]?.typingMs ?? 800;
}

export function isLastQuestion(template: Template, index: number): boolean {
  return index >= template.questions.length - 1;
}
