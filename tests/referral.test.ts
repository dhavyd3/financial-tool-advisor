import { describe, it, expect, beforeAll, afterAll } from "vitest";
import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";
import type { Repository } from "@/lib/repo/types";

// Point the file repo at a throwaway temp dir BEFORE importing it (DATA_DIR is
// resolved at module load from WC_DATA_DIR).
let repo: Repository;
let dir: string;

beforeAll(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "wc-test-"));
  process.env.WC_DATA_DIR = dir;
  const mod = await import("@/lib/repo/fileRepo");
  repo = new mod.FileRepository();
});

afterAll(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

function baseAssessment(templateId: string, referredBy: string | null) {
  return {
    templateId,
    answers: {},
    pillarScores: {},
    totalScore: 50,
    zone: "building",
    referredBy,
    consentAt: new Date().toISOString(),
  };
}

describe("file repo + referral attribution", () => {
  it("seeds the default finance template on first use", async () => {
    const t = await repo.getDefaultTemplate();
    expect(t.sector).toBe("finance");
    expect(t.config.pillars).toHaveLength(5);
  });

  it("mints a stable referral code and attributes a downstream assessment", async () => {
    const t = await repo.getDefaultTemplate();

    const owner = await repo.createAssessment(baseAssessment(t.id, null));
    const ref = await repo.createReferral(owner.id);
    expect(ref.code).toHaveLength(7);

    // createReferral is idempotent per assessment.
    const again = await repo.createReferral(owner.id);
    expect(again.code).toBe(ref.code);

    // Opening /s/<code> increments the click count.
    await repo.incrementReferralClick(ref.code);
    expect((await repo.getReferralByCode(ref.code))?.clickCount).toBe(1);

    // A new assessment started from that code records referred_by.
    const downstream = await repo.createAssessment(
      baseAssessment(t.id, ref.code),
    );
    expect(downstream.referredBy).toBe(ref.code);
    expect((await repo.getAssessment(downstream.id))?.referredBy).toBe(ref.code);
  });

  it("generates distinct codes across many assessments", async () => {
    const t = await repo.getDefaultTemplate();
    const codes = new Set<string>();
    for (let i = 0; i < 25; i++) {
      const a = await repo.createAssessment(baseAssessment(t.id, null));
      const r = await repo.createReferral(a.id);
      codes.add(r.code);
    }
    expect(codes.size).toBe(25);
  });
});
