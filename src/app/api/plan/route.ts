import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getRepo } from "@/lib/repo";
import { loadTemplate } from "@/modules/templates/loader";
import { zoneById } from "@/modules/report/radar";
import {
  buildDeterministicPlan,
  planContext,
  parsePlanSteps,
  type ImprovementPlan,
} from "@/modules/report/plan";
import type { Template } from "@/modules/templates/schema";
import type { AssessmentRecord } from "@/lib/repo";

export const runtime = "nodejs";

/**
 * Produce the improvement plan for an assessment. If ANTHROPIC_API_KEY is set,
 * one server-side Claude call turns the pillar gaps into a 3-step / 12-month
 * narrative. If the key is absent OR the call fails/returns junk, we silently
 * fall back to the deterministic template plan — the endpoint never errors on
 * the AI path, so the whole app works with zero keys. The key stays server-side.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { assessmentId?: string };
  if (!body.assessmentId) {
    return NextResponse.json({ error: "assessmentId required" }, { status: 400 });
  }

  const repo = getRepo();
  const assessment = await repo.getAssessment(body.assessmentId);
  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  const templateRecord =
    (await repo.getTemplate(assessment.templateId)) ??
    (await repo.getDefaultTemplate());
  const template = loadTemplate(templateRecord.config);
  const zone = zoneById(template, assessment.zone);

  const fallback = buildDeterministicPlan(template, assessment.pillarScores);

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(fallback);
  }

  try {
    const ai = await generateAiPlan(template, assessment, zone.name);
    return NextResponse.json(ai);
  } catch {
    // Graceful degradation — never surface an AI failure to the user.
    return NextResponse.json(fallback);
  }
}

async function generateAiPlan(
  template: Template,
  assessment: AssessmentRecord,
  zoneName: string,
): Promise<ImprovementPlan> {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  const ctx = planContext(
    template,
    assessment.pillarScores,
    assessment.totalScore,
    zoneName,
  );

  const system =
    "You are a warm, practical financial coach for everyday people in Kampala, Uganda. " +
    "Give realistic, culturally relevant advice (mobile money, SACCOs, boda/small-business income). " +
    "Return ONLY a JSON array — no preamble, no markdown.";

  const user = `A user just finished a Financial Health check.
Total score: ${ctx.totalScore}/100 (zone: ${ctx.zoneName}).
Pillars: ${ctx.pillars.map((p) => `${p.name} ${p.score}/${p.max}`).join(", ")}.
Biggest gaps (fix first): ${ctx.topGaps.map((g) => g.name).join(", ")}.

Write a 3-step, 12-month plan that starts with the biggest gap.
Return ONLY a JSON array of EXACTLY 3 objects with keys "title", "focusPillar", "detail":
- "title": short, includes a timeframe, e.g. "Months 1–4 · Savings".
- "focusPillar": the pillar name.
- "detail": 1–2 sentences, concrete, encouraging, plain language, Uganda context.`;

  const message = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
    max_tokens: 1000,
    system,
    messages: [{ role: "user", content: user }],
  });

  const text = message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  const steps = parsePlanSteps(text);
  if (!steps) throw new Error("Unparseable AI plan");
  return { steps, source: "ai" };
}
