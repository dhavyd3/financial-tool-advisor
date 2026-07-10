import { describe, it, expect } from "vitest";
import { readableAnswers } from "@/modules/report/answers";
import { getBundledFinanceTemplate } from "@/modules/templates/loader";

const template = getBundledFinanceTemplate();

describe("readableAnswers", () => {
  it("turns stored option ids into the labels the user actually saw", () => {
    const q = template.questions[0];
    const chosen = q.options[2]; // a mid option
    const rows = readableAnswers(template, { [q.id]: chosen.id });

    const row = rows.find((r) => r.questionId === q.id)!;
    expect(row.answer).toBe(chosen.label);
    expect(row.points).toBe(chosen.points);
    // pillar name is resolved, not the raw pillarId
    expect(row.pillar).toBe(
      template.pillars.find((p) => p.id === q.pillarId)!.name,
    );
  });

  it("returns one row per question, in template order", () => {
    const rows = readableAnswers(template, {});
    expect(rows.map((r) => r.questionId)).toEqual(
      template.questions.map((q) => q.id),
    );
  });

  it("marks unanswered questions and unknown option ids as null", () => {
    const q = template.questions[0];
    const rows = readableAnswers(template, { [q.id]: "does-not-exist" });

    const answered = rows.find((r) => r.questionId === q.id)!;
    expect(answered.answer).toBeNull();
    expect(answered.points).toBeNull();
    // every other question is unanswered => null
    expect(rows.filter((r) => r.answer === null)).toHaveLength(
      template.questions.length,
    );
  });
});
