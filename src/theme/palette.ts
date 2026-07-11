import { extendPaletteWithChannels } from "@/lib/colorUtils";

/**
 * SaasAble "AI" palette (Material 3 tonal roles), light scheme verbatim from
 * the template, plus an authored dark scheme: the standard M3 inversion of the
 * same tonal ramps (the free template ships light-only). Semantic
 * error/warning/success ramps are authored here too — they double as the
 * report zone colors (risk / building / strong).
 */
export function buildPalette() {
  // ---------- LIGHT ----------
  const lightTextPrimary = "#1A1C1E"; // neutral/10 - on surface
  const lightTextSecondary = "#42474E"; // neutral variant/30 - on surface variant
  const lightDivider = "#C2C7CE"; // neutral variant/80 - outline variant

  const lightPalette = {
    primary: {
      lighter: "#CCE5FF", // primary/90 - primary container
      light: "#92CCFF", // primary/80 - primary fixed dim
      main: "#006397", // primary/40 - primary
      dark: "#004B73", // primary/30 - on primary fixed variant
      darker: "#001D31", // primary/10 - on primary container
    },
    secondary: {
      lighter: "#D3E4F8", // secondary/90 - secondary container
      light: "#B7C8DB", // secondary/80 - secondary fixed dim
      main: "#4F6070", // secondary/40 - secondary
      dark: "#384858", // secondary/30 - on secondary fixed variant
      darker: "#0B1D2B", // secondary/10 - on secondary container
    },
    error: {
      lighter: "#FFDAD6", // error/90
      light: "#FFB4AB", // error/80
      main: "#BA1A1A", // error/40
      dark: "#93000A", // error/30
      darker: "#410002", // error/10
    },
    warning: {
      lighter: "#FFDF9E", // 90
      light: "#F8C64C", // 80
      main: "#7A5900", // 40
      dark: "#5D4200", // 30
      darker: "#271900", // 10
    },
    success: {
      lighter: "#C2EFB6", // 90
      light: "#8BD381", // 80
      main: "#3A6B35", // 40
      dark: "#225024", // 30
      darker: "#042100", // 10
    },
    grey: {
      50: "#F9F9FC", // neutral/98 - surface
      100: "#F1F4F9", // neutral/96 - surface container low
      200: "#EBEEF3", // neutral/94 - surface container
      300: "#E6E8EE", // neutral/92 - surface container high
      400: "#E2E2E5", // neutral/90 - surface container highest
      500: "#D7DADF", // neutral/87 - surface dim
      600: lightDivider, // neutral variant/80 - outline variant
      700: "#72787E", // neutral variant/50 - outline
      800: lightTextSecondary, // neutral variant/30 - on surface variant
      900: lightTextPrimary, // neutral/10 - on surface
    },
    text: {
      primary: lightTextPrimary,
      secondary: lightTextSecondary,
    },
    divider: lightDivider,
    background: {
      default: "#FFF",
      paper: "#FFF",
    },
  };

  // ---------- DARK (authored; M3 inversion of the same ramps) ----------
  const darkTextPrimary = "#E2E2E5"; // neutral/90 - on surface (dark)
  const darkTextSecondary = "#C2C7CE"; // neutral variant/80 - on surface variant (dark)
  const darkDivider = "#42474E"; // neutral variant/30 - outline variant (dark)

  const darkPalette = {
    primary: {
      lighter: "#004B73", // primary/30 - primary container (dark)
      light: "#5FB2F2", // primary/70
      main: "#92CCFF", // primary/80 - primary (dark)
      dark: "#CCE5FF", // primary/90
      darker: "#E7F2FF", // primary/95 - on primary container (dark)
    },
    secondary: {
      lighter: "#384858", // secondary/30 - secondary container (dark)
      light: "#9CADC0", // secondary/70
      main: "#B7C8DB", // secondary/80 - secondary (dark)
      dark: "#D3E4F8", // secondary/90
      darker: "#E9F1FB", // secondary/95
    },
    error: {
      lighter: "#93000A", // error/30 - error container (dark)
      light: "#FF897D", // error/70
      main: "#FFB4AB", // error/80 - error (dark)
      dark: "#FFDAD6", // error/90
      darker: "#FFEDEA", // error/95
    },
    warning: {
      lighter: "#5D4200", // 30
      light: "#D8A93F", // 70
      main: "#F8C64C", // 80
      dark: "#FFDF9E", // 90
      darker: "#FFEFD3", // 95
    },
    success: {
      lighter: "#225024", // 30
      light: "#70B667", // 70
      main: "#8BD381", // 80
      dark: "#C2EFB6", // 90
      darker: "#D7FBCB", // 95
    },
    grey: {
      50: "#111416", // neutral/6 - surface (dark)
      100: "#1A1C1E", // neutral/10 - surface container low
      200: "#1E2022", // neutral/12 - surface container
      300: "#282A2C", // neutral/17 - surface container high
      400: "#333537", // neutral/22 - surface container highest
      500: "#363A3C", // neutral/24 - surface bright
      600: darkDivider, // neutral variant/30 - outline variant (dark)
      700: "#8C9199", // neutral variant/60 - outline (dark)
      800: darkTextSecondary, // neutral variant/80 - on surface variant (dark)
      900: darkTextPrimary, // neutral/90 - on surface (dark)
    },
    text: {
      primary: darkTextPrimary,
      secondary: darkTextSecondary,
    },
    divider: darkDivider,
    background: {
      default: "#111416",
      paper: "#1A1C1E",
    },
  };

  const commonColor = { common: { black: "#000", white: "#fff" } };
  const extendedCommon = extendPaletteWithChannels(commonColor);

  return {
    light: {
      mode: "light" as const,
      ...extendedCommon,
      ...extendPaletteWithChannels(lightPalette),
    },
    dark: {
      mode: "dark" as const,
      ...extendedCommon,
      ...extendPaletteWithChannels(darkPalette),
    },
  };
}
