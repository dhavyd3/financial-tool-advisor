import { customAlphabet } from "nanoid";

/**
 * ============================================================================
 * REFERRAL ATTRIBUTION
 * ============================================================================
 * Every completed assessment mints a unique short code. A link /s/<code> sets a
 * cookie and redirects to the quiz; any assessment then started is auto-tagged
 * with that code (stored in assessments.referred_by). No manual codes, ever.
 * ============================================================================
 */

// Unambiguous base-56 alphabet (no 0/O, 1/I/l) so codes are easy to read/share.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const nano = customAlphabet(ALPHABET, 7);

/** A fresh 7-char short code (~56^7 space; the repo guards against collisions). */
export function generateReferralCode(): string {
  return nano();
}

/** Cookie name that carries the referring code through the quiz. */
export const REFERRAL_COOKIE = "wc_ref";

/** Cookie lifetime for attribution (30 days). */
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

/** Path a user visits to enter the funnel via a referral. */
export function referralPath(code: string): string {
  return `/s/${code}`;
}
