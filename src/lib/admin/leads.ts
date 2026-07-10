import type { ReadableAnswer } from "@/modules/report/answers";
import type { AssessmentOutcome } from "@/lib/repo/types";

/**
 * ============================================================================
 * LEADS — pure presentation + CSV (no I/O, no server-only)
 * ============================================================================
 * Types, outcome labelling, and the CSV encoder for the private dashboard. Kept
 * free of any repository/`server-only` import so it is trivially unit-testable.
 * The repository-touching loader lives in ./query.ts.
 *
 * The two categories the client cares about are made explicit here via
 * `outcome`: "lead" (asked to improve + left contact) vs "declined" (said no),
 * with "pending" for anyone who finished the quiz but hasn't chosen yet.
 * ============================================================================
 */

export type OutcomeFilter = "all" | AssessmentOutcome;

export interface OutcomeMeta {
  label: string;
  blurb: string;
  /** Badge accent colour (matches the app's zone palette). */
  color: string;
}

export const OUTCOME_META: Record<AssessmentOutcome, OutcomeMeta> = {
  lead: { label: "Lead", blurb: "Wants to improve", color: "#34D399" },
  declined: { label: "Declined", blurb: "Said no", color: "#F87171" },
  pending: { label: "Pending", blurb: "Didn’t choose", color: "#A1A1AA" },
};

const FILTERS: readonly OutcomeFilter[] = ["all", "lead", "declined", "pending"];

export function normalizeFilter(value: string | null | undefined): OutcomeFilter {
  return FILTERS.includes(value as OutcomeFilter)
    ? (value as OutcomeFilter)
    : "all";
}

export interface LeadRow {
  id: string;
  createdAt: string; // ISO
  outcome: AssessmentOutcome;
  fullName: string | null;
  phone: string | null;
  email: string | null;
  totalScore: number;
  zone: string;
  referredBy: string | null;
  consentAt: string;
  contactConsentAt: string | null;
  answers: ReadableAnswer[];
}

export interface QuestionColumn {
  id: string;
  prompt: string;
  pillar: string;
}

export interface LeadData {
  rows: LeadRow[];
  /** Stable answer columns, from the default template. */
  questions: QuestionColumn[];
  counts: Record<OutcomeFilter, number>;
}

/**
 * Encode one CSV cell (RFC 4180) AND neutralise spreadsheet formula injection:
 * a lead-supplied value like `=cmd|...` or `+HYPERLINK(...)` is prefixed with a
 * single quote so Excel/Sheets treat it as text, not a formula.
 */
export function csvCell(value: string | number | null): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const isFormula = /^[=+\-@\t\r]/.test(raw);
  const text = isFormula ? `'${raw}` : raw;
  const mustQuote = isFormula || /[",\n\r]/.test(text);
  return mustQuote ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Render the full data set as CSV. Column order is fixed and self-documenting:
 * the Outcome column makes the two categories obvious, contact columns come
 * next, then the score and every question (full prompt) as its own column.
 */
export function leadsToCsv(data: LeadData): string {
  const header = [
    "Date",
    "Outcome",
    "Full name",
    "Phone",
    "Email",
    "Score",
    "Zone",
    ...data.questions.map((q) => q.prompt),
    "Referred by",
    "Consent at",
    "Contact consent at",
    "Assessment ID",
  ];

  const lines = [header.map(csvCell).join(",")];

  for (const r of data.rows) {
    const answerById = new Map(r.answers.map((a) => [a.questionId, a.answer]));
    const cells: Array<string | number | null> = [
      r.createdAt,
      OUTCOME_META[r.outcome].label,
      r.fullName,
      r.phone,
      r.email,
      r.totalScore,
      r.zone,
      ...data.questions.map((q) => answerById.get(q.id) ?? ""),
      r.referredBy,
      r.consentAt,
      r.contactConsentAt,
      r.id,
    ];
    lines.push(cells.map(csvCell).join(","));
  }

  return lines.join("\r\n");
}
