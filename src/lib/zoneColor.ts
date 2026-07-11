/**
 * Maps template zone ids to theme semantic colors (CSS variables), so the
 * report stays legible in BOTH color schemes. The raw hexes stored in the
 * template config were designed for a dark background and are still used by
 * the OG share image (which is always dark).
 */
export function zoneColorVar(zoneId: string): string {
  switch (zoneId) {
    case "risk":
      return "var(--palette-error-main)";
    case "building":
      return "var(--palette-warning-main)";
    case "strong":
      return "var(--palette-success-main)";
    default:
      return "var(--palette-primary-main)";
  }
}
