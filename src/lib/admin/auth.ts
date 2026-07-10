import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * ============================================================================
 * ADMIN (LEADS DASHBOARD) AUTH — single shared password
 * ============================================================================
 * The dashboard exposes personal data (names, phones, emails), so it must never
 * be public. Access is gated by ONE shared password set in `WC_ADMIN_PASSWORD`.
 * If that env var is unset the whole dashboard is disabled (fail closed), so it
 * can never be accidentally shipped wide open.
 *
 * The login cookie stores a SHA-256 of the password (never the plaintext), and
 * every comparison is constant-time via fixed-length digests. This is a
 * pragmatic MVP posture for a single-operator tool — not a multi-user account
 * system. Serve over HTTPS in production (the cookie is marked Secure there).
 * ============================================================================
 */

export const ADMIN_COOKIE = "wc_admin";
/** 8 hours — long enough for a working session, short enough to auto-expire. */
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8;

/** The configured admin password, or null when the dashboard is disabled. */
export function adminPassword(): string | null {
  const pw = process.env.WC_ADMIN_PASSWORD;
  return pw && pw.length > 0 ? pw : null;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time compare of two strings via their fixed-length SHA-256 digests. */
function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

/** True if a submitted login password matches the configured one. */
export function passwordMatches(input: string): boolean {
  const pw = adminPassword();
  if (!pw) return false;
  return safeEqual(input, pw);
}

/** The opaque cookie value to store after a successful login. */
export function sessionToken(): string {
  const pw = adminPassword();
  return pw ? sha256(pw).toString("hex") : "";
}

/** Whether the current request carries a valid admin session cookie. */
export async function isAdmin(): Promise<boolean> {
  const pw = adminPassword();
  if (!pw) return false;
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!cookie) return false;
  return safeEqual(cookie, sessionToken());
}
