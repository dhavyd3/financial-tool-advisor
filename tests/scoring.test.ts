import { describe, it, expect } from "vitest";
import { getBundledFinanceTemplate } from "@/modules/templates/loader";
import {
  scoreAssessment,
  resolveZone,
  pickReaction,
  rankGaps,
} from "@/modules/scoring/engine";

const t = getBundledFinanceTemplate();

describe("scoreAssessment", () => {
  it("scores an all-best answer set at 100 in the Strong zone", () => {
    const r = scoreAssessment(t, {
      q_savings: "s3",
      q_debt: "d3",
      q_protection: "p3",
      q_planning: "pl3",
      q_income: "i3",
    });
    expect(r.totalScore).toBe(100);
    expect(r.zone.id).toBe("strong");
    for (const p of t.pillars) expect(r.pillarScores[p.id]).toBe(20);
  });

  it("scores an all-worst answer set at 0 in the At-Risk zone", () => {
    const r = scoreAssessment(t, {
      q_savings: "s0",
      q_debt: "d0",
      q_protection: "p0",
      q_planning: "pl0",
      q_income: "i0",
    });
    expect(r.totalScore).toBe(0);
    expect(r.zone.id).toBe("risk");
  });

  it("sums per-pillar points and lands in the Building zone", () => {
    // 8 + 8 + 8 + 8 + 10 = 42 -> building (40..74)
    const r = scoreAssessment(t, {
      q_savings: "s1",
      q_debt: "d1",
      q_protection: "p1",
      q_planning: "pl1",
      q_income: "i1",
    });
    expect(r.totalScore).toBe(42);
    expect(r.zone.id).toBe("building");
    expect(r.pillarScores.income).toBe(10);
  });

  it("treats missing/unknown answers as zero", () => {
    const r = scoreAssessment(t, { q_savings: "s3", q_debt: "nope" });
    expect(r.totalScore).toBe(20);
    expect(r.pillarScores.savings).toBe(20);
    expect(r.pillarScores.debt).toBe(0);
  });
});

describe("resolveZone boundaries", () => {
  it("maps totals to the correct zone at each boundary", () => {
    expect(resolveZone(t, 0).id).toBe("risk");
    expect(resolveZone(t, 39).id).toBe("risk");
    expect(resolveZone(t, 40).id).toBe("building");
    expect(resolveZone(t, 74).id).toBe("building");
    expect(resolveZone(t, 75).id).toBe("strong");
    expect(resolveZone(t, 100).id).toBe("strong");
  });
});

describe("pickReaction + rankGaps", () => {
  it("returns the config-driven reaction for a chosen option (never hardcoded)", () => {
    const q = t.questions.find((q) => q.id === "q_savings")!;
    const low = pickReaction(q, "s0");
    const high = pickReaction(q, "s3");
    expect(low).toEqual(q.reactions[0].text);
    expect(high).toEqual(q.reactions[q.reactions.length - 1].text);
    expect(low).not.toEqual(high);
  });

  it("ranks the largest pillar gap first", () => {
    const { pillarScores } = scoreAssessment(t, {
      q_savings: "s3", // 20 -> gap 0
      q_debt: "d0", // 0 -> gap 20 (largest)
      q_protection: "p2", // 15 -> gap 5
      q_planning: "pl3", // 20 -> gap 0
      q_income: "i1", // 10 -> gap 10
    });
    const ranked = rankGaps(t, pillarScores);
    expect(ranked[0].pillarId).toBe("debt");
    expect(ranked[0].gap).toBe(20);
  });
});
