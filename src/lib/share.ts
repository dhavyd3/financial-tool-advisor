/**
 * Sharing utilities. We use the Web Share API when available; otherwise (and as
 * explicit per-platform buttons) we open the platform with a PRE-FILLED message
 * + link. The user always picks the recipient — we never auto-send and never
 * touch contacts (a browser privacy boundary we respect and surface in the UI).
 */

export interface ShareContent {
  title: string;
  text: string;
  url: string;
}

export type SharePlatform = "whatsapp" | "telegram" | "facebook" | "x";

/** Deep link that opens the platform's composer with the message pre-filled. */
export function platformShareUrl(
  platform: SharePlatform,
  { text, url }: { text: string; url: string },
): string {
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(url);
  const both = encodeURIComponent(`${text} ${url}`);
  switch (platform) {
    case "whatsapp":
      return `https://wa.me/?text=${both}`;
    case "telegram":
      return `https://t.me/share/url?url=${u}&text=${t}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "x":
      return `https://twitter.com/intent/tweet?text=${t}&url=${u}`;
  }
}

export type NativeShareResult = "shared" | "cancelled" | "unsupported";

export async function nativeShare(
  content: ShareContent,
): Promise<NativeShareResult> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share(content);
      return "shared";
    } catch {
      return "cancelled";
    }
  }
  return "unsupported";
}
