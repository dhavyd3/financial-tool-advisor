import type { Theme, Components } from "@mui/material/styles";
import { generateFocusVisibleStyles } from "@/lib/focusStyle";

export default function Link(theme: Theme): Components {
  return {
    MuiLink: {
      defaultProps: {
        underline: "none",
      },
      styleOverrides: {
        root: {
          position: "relative",
          "&:focus-visible": generateFocusVisibleStyles(
            theme.vars!.palette.primary.main,
          ),
        },
      },
    },
  };
}
