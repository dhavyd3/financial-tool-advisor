import type { Theme, Components } from "@mui/material/styles";
import { generateFocusVisibleStyles } from "@/lib/focusStyle";

export default function IconButton(theme: Theme): Components {
  return {
    MuiIconButton: {
      defaultProps: {
        disableFocusRipple: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: 8,
          "&:focus-visible": generateFocusVisibleStyles(
            theme.vars!.palette.primary.main,
          ),
        },
      },
    },
  };
}
