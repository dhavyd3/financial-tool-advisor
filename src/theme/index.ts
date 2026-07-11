import { createTheme } from "@mui/material/styles";

import { buildPalette } from "./palette";
import typography from "./typography";
import componentsOverride from "./overrides";

export const colorSchemeSelector = "data-color-scheme";

const palette = buildPalette();

// Plain default theme only for the responsive typography breakpoints
// (SaasAble does the same — typography media queries use MUI defaults).
const base = createTheme();

export const theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 768,
      md: 1024,
      lg: 1266,
      xl: 1440,
    },
  },
  colorSchemes: {
    light: { palette: palette.light },
    dark: { palette: palette.dark },
  },
  cssVariables: {
    cssVarPrefix: "",
    colorSchemeSelector,
  },
  typography: typography(base),
});

theme.components = componentsOverride(theme);
