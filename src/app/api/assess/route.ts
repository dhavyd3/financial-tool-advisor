import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getRepo } from "@/lib/repo";
import { loadTemplate } from "@/modules/templates/loader";
import { scoreAssessment } from "@/modules/scoring/engine";
import { REFERRAL_COOKIE } from "@/modules/referral/attribution";

// File repo needs the Node runtime (fs). Supabase would work on either.
export const runtime = "nodejs";

const bodySchema = z.object({
  templateId: z.string(),
  answers: z.record(z.string(), z.string()),
  consentAt: z.string().min(1),
});

/**
 * Persist a completed assessment. The score is recomputed HERE from the raw
 * answers — the client's numbers are never trusted. Consent is required. A
 * referral link is minted for this assessment, and any inbound referral (from
 * the wc_ref cookie) is attributed on the new record.
 */
export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing or invalid fields (consent required)." },
      { status: 400 },
    );
  }
  const { templateId, answers, consentAt } = parsed.data;

  const repo = getRepo();

  // Load + validate the template we're scoring against.
  const templateRecord =
    (await repo.getTemplate(templateId)) ?? (await repo.getDefaultTemplate());
  const template = loadTemplate(templateRecord.config);

  // Authoritative, deterministic scoring.
  const { pillarScores, totalScore, zone } = scoreAssessment(template, answers);

  // Referral attribution: only tag if the inbound code resolves to a referral.
  const cookieStore = await cookies();
  const inbound = cookieStore.get(REFERRAL_COOKIE)?.value ?? null;
  let referredBy: string | null = null;
  if (inbound) {
    const ref = await repo.getReferralByCode(inbound);
    referredBy = ref ? ref.code : null;
  }

  const assessment = await repo.createAssessment({
    templateId: templateRecord.id,
    answers,
    pillarScores,
    totalScore,
    zone: zone.id,
    referredBy,
    consentAt,
  });

  // Mint the shareable referral this assessment owns.
  const referral = await repo.createReferral(assessment.id);

  return NextResponse.json({ id: assessment.id, referralCode: referral.code });
}
