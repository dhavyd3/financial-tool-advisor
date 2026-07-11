import { promises as fs } from "node:fs";
import path from "node:path";
import { nanoid } from "nanoid";
import { getBundledFinanceTemplate } from "@/modules/templates/loader";
import { generateReferralCode } from "@/modules/referral/attribution";
import type {
  AssessmentRecord,
  ContactDetails,
  CreateAssessmentInput,
  ReferralRecord,
  Repository,
  TemplateRecord,
} from "./types";

/**
 * ============================================================================
 * FILE-BACKED REPOSITORY (zero-config default)
 * ============================================================================
 * Persists everything to JSON files under WC_DATA_DIR (default .data/). This is
 * why the app runs end-to-end with `npm install && npm run dev` and no Docker,
 * no Supabase, no keys. Data survives restarts. Writes are serialized through a
 * tiny in-process queue and made atomic via write-temp-then-rename.
 * ============================================================================
 */

const DATA_DIR = path.resolve(
  process.cwd(),
  process.env.WC_DATA_DIR || ".data",
);
const TEMPLATES_FILE = path.join(DATA_DIR, "templates.json");
const ASSESSMENTS_FILE = path.join(DATA_DIR, "assessments.json");
const REFERRALS_FILE = path.join(DATA_DIR, "referrals.json");

// Serialize all mutations so concurrent requests can't clobber each other.
let writeChain: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeChain.then(fn, fn);
  writeChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function ensureDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await ensureDir();
  const tmp = `${file}.${nanoid(6)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

/**
 * Fill defaults for the contact/outcome fields on records written BEFORE those
 * fields existed, so the file store honours the AssessmentRecord contract just
 * like the Supabase mapper does. New records already carry them.
 */
function normalizeAssessment(r: AssessmentRecord): AssessmentRecord {
  return {
    ...r,
    outcome: r.outcome ?? "pending",
    fullName: r.fullName ?? null,
    phone: r.phone ?? null,
    email: r.email ?? null,
    contactConsentAt: r.contactConsentAt ?? null,
  };
}

/** Seed the default finance template into templates.json on first use. */
async function ensureSeeded(): Promise<TemplateRecord[]> {
  const existing = await readJson<TemplateRecord[]>(TEMPLATES_FILE, []);
  if (existing.length > 0) return existing;

  const config = getBundledFinanceTemplate();
  const seeded: TemplateRecord[] = [
    { id: config.id, name: config.name, sector: config.sector, config },
  ];
  await writeJson(TEMPLATES_FILE, seeded);
  return seeded;
}

export class FileRepository implements Repository {
  async getDefaultTemplate(): Promise<TemplateRecord> {
    const templates = await ensureSeeded();
    const finance = templates.find((t) => t.sector === "finance");
    return finance ?? templates[0];
  }

  async getTemplate(id: string): Promise<TemplateRecord | null> {
    const templates = await ensureSeeded();
    return templates.find((t) => t.id === id) ?? null;
  }

  async createAssessment(
    input: CreateAssessmentInput,
  ): Promise<AssessmentRecord> {
    return withLock(async () => {
      const all = await readJson<AssessmentRecord[]>(ASSESSMENTS_FILE, []);
      const record: AssessmentRecord = {
        id: nanoid(12),
        templateId: input.templateId,
        answers: input.answers,
        pillarScores: input.pillarScores,
        totalScore: input.totalScore,
        zone: input.zone,
        referredBy: input.referredBy,
        consentAt: input.consentAt,
        // Contact/outcome default to an anonymous "pending" record; the
        // improve/contact step fills these in later.
        outcome: input.outcome ?? "pending",
        fullName: input.fullName ?? null,
        phone: input.phone ?? null,
        email: input.email ?? null,
        contactConsentAt: input.contactConsentAt ?? null,
        createdAt: new Date().toISOString(),
      };
      all.push(record);
      await writeJson(ASSESSMENTS_FILE, all);
      return record;
    });
  }

  async getAssessment(id: string): Promise<AssessmentRecord | null> {
    const all = await readJson<AssessmentRecord[]>(ASSESSMENTS_FILE, []);
    const found = all.find((a) => a.id === id);
    return found ? normalizeAssessment(found) : null;
  }

  async attachContact(
    id: string,
    contact: ContactDetails,
  ): Promise<AssessmentRecord | null> {
    return withLock(async () => {
      const all = await readJson<AssessmentRecord[]>(ASSESSMENTS_FILE, []);
      const found = all.find((a) => a.id === id);
      if (!found) return null;
      found.outcome = "lead";
      found.fullName = contact.fullName;
      found.phone = contact.phone;
      found.email = contact.email;
      found.contactConsentAt = contact.contactConsentAt;
      await writeJson(ASSESSMENTS_FILE, all);
      return normalizeAssessment(found);
    });
  }

  async markDeclined(id: string): Promise<AssessmentRecord | null> {
    return withLock(async () => {
      const all = await readJson<AssessmentRecord[]>(ASSESSMENTS_FILE, []);
      const found = all.find((a) => a.id === id);
      if (!found) return null;
      found.outcome = "declined";
      found.fullName = null;
      found.phone = null;
      found.email = null;
      found.contactConsentAt = null;
      await writeJson(ASSESSMENTS_FILE, all);
      return normalizeAssessment(found);
    });
  }

  async listAssessments(): Promise<AssessmentRecord[]> {
    const all = await readJson<AssessmentRecord[]>(ASSESSMENTS_FILE, []);
    // Newest first. createdAt is an ISO string, so lexical sort == chronological.
    return [...all]
      .map(normalizeAssessment)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createReferral(assessmentId: string): Promise<ReferralRecord> {
    return withLock(async () => {
      const all = await readJson<ReferralRecord[]>(REFERRALS_FILE, []);

      // Reuse the existing referral if this assessment already has one.
      const owned = all.find((r) => r.assessmentId === assessmentId);
      if (owned) return owned;

      // Generate a collision-free code.
      let code = generateReferralCode();
      while (all.some((r) => r.code === code)) code = generateReferralCode();

      const record: ReferralRecord = {
        id: nanoid(12),
        code,
        assessmentId,
        createdAt: new Date().toISOString(),
        clickCount: 0,
      };
      all.push(record);
      await writeJson(REFERRALS_FILE, all);
      return record;
    });
  }

  async getReferralByCode(code: string): Promise<ReferralRecord | null> {
    const all = await readJson<ReferralRecord[]>(REFERRALS_FILE, []);
    return all.find((r) => r.code === code) ?? null;
  }

  async getReferralByAssessment(
    assessmentId: string,
  ): Promise<ReferralRecord | null> {
    const all = await readJson<ReferralRecord[]>(REFERRALS_FILE, []);
    return all.find((r) => r.assessmentId === assessmentId) ?? null;
  }

  async incrementReferralClick(code: string): Promise<void> {
    await withLock(async () => {
      const all = await readJson<ReferralRecord[]>(REFERRALS_FILE, []);
      const ref = all.find((r) => r.code === code);
      if (!ref) return;
      ref.clickCount += 1;
      await writeJson(REFERRALS_FILE, all);
    });
  }
}
