import { alpha } from "@mui/material/styles";

/**
 * Converts a hex color string to an RGB channel string ("r g b").
 * e.g. "#C8FAD6" -> "200 250 214". Supports #RGB, #RGBA, #RRGGBB, #RRGGBBAA.
 */
export function hexToRgbChannel(hex: string): string {
  let cleaned = hex.replace(/^#/, "");

  if (cleaned.length === 3 || cleaned.length === 4) {
    cleaned = cleaned
      .split("")
      .map((c) => c + c)
      .join("");
  }

  if (cleaned.length !== 6 && cleaned.length !== 8) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);

  return `${r} ${g} ${b}`;
}

/**
 * Recursively adds `<key>Channel` ("r g b") entries next to every hex color in
 * a palette object, so `withAlpha` can build `rgba(var(--...Channel) / a)`.
 */
export function extendPaletteWithChannels<T extends object>(palette: T): T {
  const result = { ...(palette as Record<string, unknown>) };

  Object.entries(palette).forEach(([k, v]) => {
    if (typeof v === "string" && v.startsWith("#")) {
      result[`${k}Channel`] = hexToRgbChannel(v);
    } else if (typeof v === "object" && v !== null) {
      result[k] = extendPaletteWithChannels(v as object);
    }
  });

  return result as T;
}

/** Alpha for both plain colors and MUI CSS-var tokens (`var(--palette-...)`). */
export function withAlpha(color: string, opacity: number): string {
  // Case 1: normal color (hex, rgb, hsl…)
  if (/^#|rgb|hsl|color/i.test(color)) {
    return alpha(color, opacity);
  }

  // Case 2: CSS var: var(--palette-xxx) — inject "Channel" before the closing paren
  if (color.startsWith("var(")) {
    return color
      .replace(/(--[a-zA-Z0-9-]+)(.*)\)/, `$1Channel$2)`)
      .replace(/^var\((.+)\)$/, `rgba(var($1) / ${opacity})`);
  }

  return color;
}
