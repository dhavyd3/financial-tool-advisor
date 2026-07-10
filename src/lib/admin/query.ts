import "server-only";
import { getRepo } from "@/lib/repo";
import { loadTemplate } from "@/modules/templates/loader";
import { readableAnswers } from "@/modules/report/answers";
import type { Template } from "@/modules/templates/schema";
import type { LeadData, LeadRow, OutcomeFilter } from "./leads";

/**
 * ============================================================================
 * LEADS QUERY (server-only)
 * ============================================================================
 * Loads every assessment through the repository (file store OR Supabase — this
 * code doesn't care which), translates the coded answers into words, and groups
 * them by outcome. Kept separate from ./leads.ts so the pure CSV/format helpers
 * there stay unit-testable without pulling in `server-only`.
 * ============================================================================
 */

/**
 * Load + shape all assessments for the dashboard/export. `filter` narrows the
 * returned rows; `counts` always reflects the full set so the tab badges stay
 * accurate regardless of the active filter.
 */
export async function getLeadData(
  filter: OutcomeFilter = "all",
): Promise<LeadData> {
  const repo = getRepo();
  const [records, defaultTemplate] = await Promise.all([
    repo.listAssessments(),
    repo.getDefaultTemplate(),
  ]);

  const defaultLoaded = loadTemplate(defaultTemplate.config);

  // Translate each record with its OWN template; cache loaded templates by id.
  const cache = new Map<string, Template>([[defaultTemplate.id, defaultLoaded]]);
  const templateFor = async (id: string): Promise<Template> => {
    const hit = cache.get(id);
    if (hit) return hit;
    const rec = await repo.getTemplate(id);
    const loaded = rec ? loadTemplate(rec.config) : defaultLoaded;
    cache.set(id, loaded);
    return loaded;
  };

  const allRows: LeadRow[] = [];
  for (const r of records) {
    const template = await templateFor(r.templateId);
    allRows.push({
      id: r.id,
      createdAt: r.createdAt,
      outcome: r.outcome,
      fullName: r.fullName,
      phone: r.phone,
      email: r.email,
      totalScore: r.totalScore,
      zone: r.zone,
      referredBy: r.referredBy,
      consentAt: r.consentAt,
      contactConsentAt: r.contactConsentAt,
      answers: readableAnswers(template, r.answers),
    });
  }

  const counts: Record<OutcomeFilter, number> = {
    all: allRows.length,
    lead: allRows.filter((r) => r.outcome === "lead").length,
    declined: allRows.filter((r) => r.outcome === "declined").length,
    pending: allRows.filter((r) => r.outcome === "pending").length,
  };

  const rows =
    filter === "all" ? allRows : allRows.filter((r) => r.outcome === filter);

  const pillarName = new Map(defaultLoaded.pillars.map((p) => [p.id, p.name]));
  return {
    rows,
    questions: defaultLoaded.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      pillar: pillarName.get(q.pillarId) ?? q.pillarId,
    })),
    counts,
  };
}
