import type { Components } from "@mui/material/styles";

export default function Container(): Components {
  return {
    MuiContainer: {
      styleOverrides: {
        root: {
          "&.MuiContainer-maxWidthXl": {
            maxWidth: 1266,
          },
          "&.MuiContainer-maxWidthLg": {
            maxWidth: 1128,
          },
        },
      },
    },
  };
}
