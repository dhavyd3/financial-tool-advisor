import type { Components } from "@mui/material/styles";

export default function Chip(): Components {
  return {
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 74,
          height: "auto",
        },
        label: {
          padding: "12px 24px",
          svg: {
            verticalAlign: "middle",
          },
        },
      },
    },
  };
}
