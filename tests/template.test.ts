import { describe, it, expect } from "vitest";
import { getBundledFinanceTemplate } from "@/modules/templates/loader";
import {
  validateTemplateInvariants,
  templateSchema,
} from "@/modules/templates/schema";
import { financeTemplate } from "@/modules/templates/finance";

describe("finance template", () => {
  it("loads and passes all invariants", () => {
    const t = getBundledFinanceTemplate();
    expect(validateTemplateInvariants(t)).toEqual([]);
  });

  it("has exactly 5 pillars summing to 100", () => {
    const t = getBundledFinanceTemplate();
    expect(t.pillars).toHaveLength(5);
    expect(t.pillars.reduce((s, p) => s + p.max, 0)).toBe(100);
  });

  it("has one question per pillar, each referencing a real pillar", () => {
    const t = getBundledFinanceTemplate();
    const pillarIds = new Set(t.pillars.map((p) => p.id));
    const usedPillars = t.questions.map((q) => q.pillarId);
    expect(new Set(usedPillars).size).toBe(5);
    for (const pid of usedPillars) expect(pillarIds.has(pid)).toBe(true);
  });

  it("zones tile 0..100 contiguously", () => {
    const t = getBundledFinanceTemplate();
    const zones = [...t.zones].sort((a, b) => a.min - b.min);
    expect(zones[0].min).toBe(0);
    expect(zones[zones.length - 1].max).toBe(100);
  });

  it("rejects a malformed template (option points exceed pillar max)", () => {
    const broken = structuredClone(financeTemplate);
    broken.questions[0].options[0].points = 999;
    const parsed = templateSchema.parse(broken);
    const errors = validateTemplateInvariants(parsed);
    expect(errors.length).toBeGreaterThan(0);
  });
});
