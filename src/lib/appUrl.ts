import { headers } from "next/headers";

/** Drop any trailing slashes so we can safely append paths. */
function clean(u: string): string {
  return u.replace(/\/+$/, "");
}

/**
 * Absolute base URL for the CURRENT request — it matches whatever domain the
 * user is actually on: localhost in dev, a Vercel preview/branch URL, or the
 * production domain once promoted. This is what share/referral links use, so
 * they're always real, clickable https URLs (never localhost).
 *
 * `NEXT_PUBLIC_APP_URL` overrides everything — set it only if you want links
 * pinned to a canonical custom domain regardless of how the page was reached.
 */
export async function requestBaseUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_APP_URL) return clean(process.env.NEXT_PUBLIC_APP_URL);

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto =
      h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

/**
 * Env-only base URL for static contexts (e.g. `metadataBase`) where request
 * headers aren't available. Prefers an explicit override, then the Vercel
 * production/deployment domain, then localhost.
 */
export function envBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return clean(process.env.NEXT_PUBLIC_APP_URL);

  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${clean(vercel)}`;

  return "http://localhost:3000";
}
