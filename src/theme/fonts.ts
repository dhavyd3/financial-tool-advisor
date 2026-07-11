import { Archivo, Figtree } from "next/font/google";

/**
 * SaasAble type pairing: Archivo for display headings (h1–h4 + base),
 * Figtree for body/label text. Exposed as CSS variables consumed by the
 * theme's typography scale.
 */
export const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

export const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});
