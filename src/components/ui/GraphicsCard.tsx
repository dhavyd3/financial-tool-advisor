"use client";

import Card from "@mui/material/Card";
import type { CardProps } from "@mui/material/Card";

/** SaasAble rounded grey surface card used across sections. */
export function GraphicsCard({ sx, children, ...rest }: CardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: "grey.100",
        borderRadius: { xs: 6, sm: 8, md: 10 },
        ...sx,
      }}
      {...rest}
    >
      {children}
    </Card>
  );
}
