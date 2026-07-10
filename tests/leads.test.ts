import { describe, it, expect, beforeAll, afterAll } from "vitest";
import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";
import {
  csvCell,
  leadsToCsv,
  normalizeFilter,
  type LeadData,
} from "@/lib/admin/leads";
import type { Repository } from "@/lib/repo/types";

/* --------------------------------------------------- pure CSV / formatting */

describe("csvCell", () => {
  it("leaves plain values untouched and quotes only when needed", () => {
    expect(csvCell("Jane")).toBe("Jane");
    expect(csvCell(72)).toBe("72");
    expect(csvCell(null)).toBe("");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });

  it("defuses spreadsheet formula injection with a leading apostrophe", () => {
    expect(csvCell("=SUM(1+1)")).toBe(`"'=SUM(1+1)"`);
    expect(csvCell("+1234")).toBe(`"'+1234"`);
    expect(csvCell("@ref")).toBe(`"'@ref"`);
  });
});

describe("normalizeFilter", () => {
  it("accepts known outcomes and falls back to all", () => {
    expect(normalizeFilter("lead")).toBe("lead");
    expect(normalizeFilter("declined")).toBe("declined");
    expect(normalizeFilter("pending")).toBe("pending");
    expect(normalizeFilter("garbage")).toBe("all");
    expect(normalizeFilter(null)).toBe("all");
  });
});

describe("leadsToCsv", () => {
  const data: LeadData = {
    questions: [{ id: "q1", prompt: "How much do you save?", pillar: "Savings" }],
    counts: { all: 2, lead: 2, declined: 0, pending: 0 },
    rows: [
      {
        id: "a1",
        createdAt: "2026-07-01T10:00:00.000Z",
        outcome: "lead",
        fullName: "Jane Nakato",
        phone: "+256700000001",
        email: "jane@example.com",
        totalScore: 72,
        zone: "building",
        referredBy: null,
        consentAt: "2026-07-01T10:00:00.000Z",
        contactConsentAt: "2026-07-01T10:01:00.000Z",
        answers: [
          {
            questionId: "q1",
            prompt: "How much do you save?",
            pillar: "Savings",
            answer: "3 to 6 months",
            points: 15,
          },
        ],
      },
      {
        id: "a2",
        createdAt: "2026-07-01T09:00:00.000Z",
        outcome: "lead",
        fullName: "=SUM(1+1)",
        phone: null,
        email: null,
        totalScore: 10,
        zone: "risk",
        referredBy: null,
        consentAt: "2026-07-01T09:00:00.000Z",
        contactConsentAt: "2026-07-01T09:00:00.000Z",
        answers: [
          {
            questionId: "q1",
            prompt: "How much do you save?",
            pillar: "Savings",
            answer: null,
            points: null,
          },
        ],
      },
    ],
  };

  it("shows readable labels and an explicit Outcome column, not codes", () => {
    const csv = leadsToCsv(data);
    const [header] = csv.split("\r\n");
    expect(header).toContain("Outcome");
    expect(header).toContain("How much do you save?");
    expect(csv).toContain("Jane Nakato");
    expect(csv).toContain("3 to 6 months");
    expect(csv).toContain("Lead");
  });

  it("keeps injected formulas inert in the exported file", () => {
    const csv = leadsToCsv(data);
    expect(csv).toContain("'=SUM(1+1)");
    expect(csv).not.toMatch(/(^|,)=SUM/); // never a bare formula cell
  });
});

/* ---------------------------------------- repository: outcome + contact I/O */

describe("file repo — outcome & contact persistence", () => {
  let repo: Repository;
  let dir: string;
  let templateId: string;

  beforeAll(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "wc-leads-"));
    process.env.WC_DATA_DIR = dir;
    const mod = await import("@/lib/repo/fileRepo");
    repo = new mod.FileRepository();
    templateId = (await repo.getDefaultTemplate()).id;
  });

  afterAll(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  it("defaults a new assessment to pending with no contact", async () => {
    const a = await repo.createAssessment({
      templateId,
      answers: {},
      pillarScores: {},
      totalScore: 0,
      zone: "risk",
      referredBy: null,
      consentAt: new Date().toISOString(),
    });
    expect(a.outcome).toBe("pending");
    expect(a.fullName).toBeNull();
    expect(a.phone).toBeNull();
    expect(a.email).toBeNull();
    expect(a.contactConsentAt).toBeNull();
  });

  it("round-trips a lead's contact details", async () => {
    const now = new Date().toISOString();
    const created = await repo.createAssessment({
      templateId,
      answers: {},
      pillarScores: {},
      totalScore: 80,
      zone: "strong",
      referredBy: null,
      consentAt: now,
      outcome: "lead",
      fullName: "Peter Okello",
      phone: "+256700000002",
      email: "peter@example.com",
      contactConsentAt: now,
    });

    const fetched = await repo.getAssessment(created.id);
    expect(fetched?.outcome).toBe("lead");
    expect(fetched?.fullName).toBe("Peter Okello");
    expect(fetched?.phone).toBe("+256700000002");
    expect(fetched?.email).toBe("peter@example.com");
    expect(fetched?.contactConsentAt).toBe(now);
  });

  it("lists every assessment, newest first", async () => {
    await repo.createAssessment({
      templateId,
      answers: {},
      pillarScores: {},
      totalScore: 45,
      zone: "building",
      referredBy: null,
      consentAt: new Date().toISOString(),
      outcome: "declined",
    });

    const all = await repo.listAssessments();
    expect(all.length).toBeGreaterThanOrEqual(3);
    // createdAt is ISO, so it must be non-increasing down the list.
    for (let i = 1; i < all.length; i++) {
      expect(all[i - 1].createdAt >= all[i].createdAt).toBe(true);
    }
    expect(all.map((a) => a.outcome)).toContain("declined");
  });

  it("normalizes legacy rows written before the contact fields existed", async () => {
    // Simulate a pre-migration record: write it straight to disk without the
    // new fields, bypassing createAssessment.
    const file = path.join(dir, "assessments.json");
    const rows = JSON.parse(await fs.readFile(file, "utf8"));
    rows.push({
      id: "legacy-001",
      templateId,
      answers: {},
      pillarScores: {},
      totalScore: 50,
      zone: "building",
      referredBy: null,
      createdAt: "2020-01-01T00:00:00.000Z",
      consentAt: "2020-01-01T00:00:00.000Z",
    });
    await fs.writeFile(file, JSON.stringify(rows), "utf8");

    const fetched = await repo.getAssessment("legacy-001");
    expect(fetched?.outcome).toBe("pending");
    expect(fetched?.fullName).toBeNull();

    const listed = (await repo.listAssessments()).find(
      (a) => a.id === "legacy-001",
    );
    expect(listed?.outcome).toBe("pending");
  });
});
