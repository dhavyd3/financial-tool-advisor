import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { generateReferralCode } from "@/modules/referral/attribution";
import type { Template } from "@/modules/templates/schema";
import type {
  AssessmentOutcome,
  AssessmentRecord,
  ContactDetails,
  CreateAssessmentInput,
  ReferralRecord,
  Repository,
  TemplateRecord,
} from "./types";

/**
 * ============================================================================
 * SUPABASE REPOSITORY (opt-in)
 * ============================================================================
 * Same interface as the file repo, backed by Postgres. Uses the SERVICE-ROLE
 * key and therefore runs on the server only — never import this from client
 * code. RLS is enabled on the tables; the service-role client is the single
 * trusted accessor (see documentation/data-model.md). Activate by setting
 * SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY; run supabase/migrations + seed.sql.
 * ============================================================================
 */

interface TemplateRow {
  id: string;
  name: string;
  sector: string;
  config: Template;
}
interface AssessmentRow {
  id: string;
  template_id: string;
  answers: Record<string, string>;
  pillar_scores: Record<string, number>;
  total_score: number;
  zone: string;
  referred_by: string | null;
  created_at: string;
  consent_at: string;
  // Added with the contact/leads migration; optional here so the mapper tolerates
  // rows read from a DB that predates the columns.
  outcome?: string | null;
  full_name?: string | null;
  phone?: string | null;
  email?: string | null;
  contact_consent_at?: string | null;
}
interface ReferralRow {
  id: string;
  code: string;
  assessment_id: string;
  created_at: string;
  click_count: number;
}

function toTemplate(r: TemplateRow): TemplateRecord {
  return { id: r.id, name: r.name, sector: r.sector, config: r.config };
}
function toOutcome(v: string | null | undefined): AssessmentOutcome {
  return v === "lead" || v === "declined" ? v : "pending";
}
function toAssessment(r: AssessmentRow): AssessmentRecord {
  return {
    id: r.id,
    templateId: r.template_id,
    answers: r.answers,
    pillarScores: r.pillar_scores,
    totalScore: r.total_score,
    zone: r.zone,
    referredBy: r.referred_by,
    createdAt: r.created_at,
    consentAt: r.consent_at,
    outcome: toOutcome(r.outcome),
    fullName: r.full_name ?? null,
    phone: r.phone ?? null,
    email: r.email ?? null,
    contactConsentAt: r.contact_consent_at ?? null,
  };
}
function toReferral(r: ReferralRow): ReferralRecord {
  return {
    id: r.id,
    code: r.code,
    assessmentId: r.assessment_id,
    createdAt: r.created_at,
    clickCount: r.click_count,
  };
}

export class SupabaseRepository implements Repository {
  private db: SupabaseClient;

  constructor() {
    this.db = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }

  async getDefaultTemplate(): Promise<TemplateRecord> {
    const { data, error } = await this.db
      .from("templates")
      .select("*")
      .eq("sector", "finance")
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("No finance template seeded. Run supabase/seed.sql.");
    return toTemplate(data as TemplateRow);
  }

  async getTemplate(id: string): Promise<TemplateRecord | null> {
    const { data, error } = await this.db
      .from("templates")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? toTemplate(data as TemplateRow) : null;
  }

  async createAssessment(
    input: CreateAssessmentInput,
  ): Promise<AssessmentRecord> {
    const { data, error } = await this.db
      .from("assessments")
      .insert({
        template_id: input.templateId,
        answers: input.answers,
        pillar_scores: input.pillarScores,
        total_score: input.totalScore,
        zone: input.zone,
        referred_by: input.referredBy,
        consent_at: input.consentAt,
        outcome: input.outcome ?? "pending",
        full_name: input.fullName ?? null,
        phone: input.phone ?? null,
        email: input.email ?? null,
        contact_consent_at: input.contactConsentAt ?? null,
      })
      .select("*")
      .single();
    if (error) throw error;
    return toAssessment(data as AssessmentRow);
  }

  async getAssessment(id: string): Promise<AssessmentRecord | null> {
    const { data, error } = await this.db
      .from("assessments")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? toAssessment(data as AssessmentRow) : null;
  }

  async attachContact(
    id: string,
    contact: ContactDetails,
  ): Promise<AssessmentRecord | null> {
    const { data, error } = await this.db
      .from("assessments")
      .update({
        outcome: "lead",
        full_name: contact.fullName,
        phone: contact.phone,
        email: contact.email,
        contact_consent_at: contact.contactConsentAt,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? toAssessment(data as AssessmentRow) : null;
  }

  async markDeclined(id: string): Promise<AssessmentRecord | null> {
    const { data, error } = await this.db
      .from("assessments")
      .update({
        outcome: "declined",
        full_name: null,
        phone: null,
        email: null,
        contact_consent_at: null,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? toAssessment(data as AssessmentRow) : null;
  }

  async listAssessments(): Promise<AssessmentRecord[]> {
    const { data, error } = await this.db
      .from("assessments")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as AssessmentRow[]).map(toAssessment);
  }

  async createReferral(assessmentId: string): Promise<ReferralRecord> {
    // Reuse if one already exists for this assessment.
    const existing = await this.getReferralByAssessment(assessmentId);
    if (existing) return existing;

    // Retry a few times on the (very unlikely) unique-code collision.
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateReferralCode();
      const { data, error } = await this.db
        .from("referrals")
        .insert({ code, assessment_id: assessmentId, click_count: 0 })
        .select("*")
        .single();
      if (!error) return toReferral(data as ReferralRow);
      // 23505 = unique_violation -> try a new code; anything else is fatal.
      if ((error as { code?: string }).code !== "23505") throw error;
    }
    throw new Error("Could not mint a unique referral code.");
  }

  async getReferralByCode(code: string): Promise<ReferralRecord | null> {
    const { data, error } = await this.db
      .from("referrals")
      .select("*")
      .eq("code", code)
      .maybeSingle();
    if (error) throw error;
    return data ? toReferral(data as ReferralRow) : null;
  }

  async getReferralByAssessment(
    assessmentId: string,
  ): Promise<ReferralRecord | null> {
    const { data, error } = await this.db
      .from("referrals")
      .select("*")
      .eq("assessment_id", assessmentId)
      .maybeSingle();
    if (error) throw error;
    return data ? toReferral(data as ReferralRow) : null;
  }

  async incrementReferralClick(code: string): Promise<void> {
    // Read-modify-write; fine for MVP click counts.
    const ref = await this.getReferralByCode(code);
    if (!ref) return;
    const { error } = await this.db
      .from("referrals")
      .update({ click_count: ref.clickCount + 1 })
      .eq("code", code);
    if (error) throw error;
  }
}
