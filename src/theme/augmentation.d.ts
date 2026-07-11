import type { CSSProperties } from "react";

declare module "@mui/material/styles" {
  interface PaletteColor {
    lighter: string;
    darker: string;
    lighterChannel?: string;
    darkerChannel?: string;
  }
  interface SimplePaletteColorOptions {
    lighter?: string;
    darker?: string;
    lighterChannel?: string;
    lightChannel?: string;
    mainChannel?: string;
    darkChannel?: string;
    darkerChannel?: string;
  }
  interface TypographyVariants {
    caption1: CSSProperties;
    caption2: CSSProperties;
  }
  interface TypographyVariantsOptions {
    caption1?: CSSProperties;
    caption2?: CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    caption1: true;
    caption2: true;
  }
}

export {};
