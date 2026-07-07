import type { Template } from "@/modules/templates/schema";
import type { Answers } from "@/modules/scoring/engine";

/**
 * ============================================================================
 * REPOSITORY (DATA-ACCESS) INTERFACE
 * ============================================================================
 * The rest of the app talks ONLY to this interface — never to Supabase or the
 * filesystem directly. That keeps storage swappable: the file-backed repo is
 * the zero-config default; the Supabase repo activates when env vars are set.
 * See src/lib/repo/index.ts for the factory.
 * ============================================================================
 */

export interface TemplateRecord {
  id: string;
  name: string;
  sector: string;
  /** The full, validated scorecard config (pillars, questions, zones, copy). */
  config: Template;
}

export interface AssessmentRecord {
  id: string;
  templateId: string;
  answers: Answers;
  pillarScores: Record<string, number>;
  totalScore: number;
  /** Zone id (e.g. "risk" | "building" | "strong"). */
  zone: string;
  /** Referral code this assessment was attributed to, or null. */
  referredBy: string | null;
  createdAt: string;
  /** When the user gave explicit consent (Uganda DPA 2019). */
  consentAt: string;
}

export interface ReferralRecord {
  id: string;
  code: string;
  /** The assessment that owns/earns this referral link. */
  assessmentId: string;
  createdAt: string;
  clickCount: number;
}

export interface CreateAssessmentInput {
  templateId: string;
  answers: Answers;
  pillarScores: Record<string, number>;
  totalScore: number;
  zone: string;
  referredBy: string | null;
  consentAt: string;
}

export interface Repository {
  getDefaultTemplate(): Promise<TemplateRecord>;
  getTemplate(id: string): Promise<TemplateRecord | null>;

  createAssessment(input: CreateAssessmentInput): Promise<AssessmentRecord>;
  getAssessment(id: string): Promise<AssessmentRecord | null>;

  /** Mint the unique short link owned by a completed assessment. */
  createReferral(assessmentId: string): Promise<ReferralRecord>;
  getReferralByCode(code: string): Promise<ReferralRecord | null>;
  getReferralByAssessment(assessmentId: string): Promise<ReferralRecord | null>;
  incrementReferralClick(code: string): Promise<void>;
}
