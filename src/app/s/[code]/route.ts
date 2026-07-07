import { NextResponse } from "next/server";
import { getRepo } from "@/lib/repo";
import {
  REFERRAL_COOKIE,
  REFERRAL_COOKIE_MAX_AGE,
} from "@/modules/referral/attribution";

export const runtime = "nodejs";

/**
 * Referral entry point. Opening /s/<code>:
 *   1. increments the referral's click_count,
 *   2. drops a wc_ref cookie so the next completed assessment is attributed,
 *   3. redirects into the quiz.
 * Unknown codes just redirect (no cookie) — no dead ends.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const repo = getRepo();

  const referral = await repo.getReferralByCode(code);
  const res = NextResponse.redirect(new URL("/assess", req.url));

  if (referral) {
    await repo.incrementReferralClick(code);
    res.cookies.set(REFERRAL_COOKIE, code, {
      path: "/",
      maxAge: REFERRAL_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
  }

  return res;
}
