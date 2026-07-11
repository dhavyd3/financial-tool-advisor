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

/**
 * Which of the two lead categories a completed assessment falls into. This is
 * the single, explicit source of truth for "accepted vs refused" — never inferred
 * from whether the contact fields happen to be filled.
 *  - "pending"  — finished the quiz, hasn't answered the "improve?" step yet
 *  - "lead"     — asked to improve and left contact details (a marketing lead)
 *  - "declined" — saw the score and chose not to continue
 */
export type AssessmentOutcome = "pending" | "lead" | "declined";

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
  /** When the user gave explicit consent to store answers (Uganda DPA 2019). */
  consentAt: string;

  /** Lead category — see AssessmentOutcome. Defaults to "pending" on create. */
  outcome: AssessmentOutcome;
  /** Contact details — captured ONLY for leads (null for pending/declined). */
  fullName: string | null;
  phone: string | null;
  email: string | null;
  /** When the user consented to be contacted — distinct from `consentAt`. */
  contactConsentAt: string | null;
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
  /**
   * Contact/outcome fields are OPTIONAL at creation. Today an assessment is
   * created as "pending" when the quiz finishes; the improve/contact step (part
   * of the assessment flow) later records the outcome + contact. They are also
   * accepted here so a single-save flow can persist them at creation time.
   */
  outcome?: AssessmentOutcome;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  contactConsentAt?: string | null;
}

/** Contact details captured by the improve/contact step (all required). */
export interface ContactDetails {
  fullName: string;
  phone: string;
  email: string;
  /** Server-set timestamp of the explicit contact consent. */
  contactConsentAt: string;
}

export interface Repository {
  getDefaultTemplate(): Promise<TemplateRecord>;
  getTemplate(id: string): Promise<TemplateRecord | null>;

  createAssessment(input: CreateAssessmentInput): Promise<AssessmentRecord>;
  getAssessment(id: string): Promise<AssessmentRecord | null>;
  /** Every assessment, newest first — powers the private leads dashboard/export. */
  listAssessments(): Promise<AssessmentRecord[]>;

  /** Improve step, "yes": store contact details and flip outcome to "lead". */
  attachContact(
    id: string,
    contact: ContactDetails,
  ): Promise<AssessmentRecord | null>;
  /** Improve step, "no": flip outcome to "declined" (contact fields stay null). */
  markDeclined(id: string): Promise<AssessmentRecord | null>;

  /** Mint the unique short link owned by a completed assessment. */
  createReferral(assessmentId: string): Promise<ReferralRecord>;
  getReferralByCode(code: string): Promise<ReferralRecord | null>;
  getReferralByAssessment(assessmentId: string): Promise<ReferralRecord | null>;
  incrementReferralClick(code: string): Promise<void>;
}
