"use client";

import type { ReactNode } from "react";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Container from "@mui/material/Container";
import type { SxProps, Theme } from "@mui/material/styles";

/** SaasAble section container: xl/lg max-widths on desktop, padded on mobile. */
export function ContainerWrapper({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  const theme = useTheme();
  const upMD = useMediaQuery(theme.breakpoints.up("md"));
  const upXL = useMediaQuery(theme.breakpoints.up("xl"));
  const downMD = useMediaQuery(theme.breakpoints.down("md"));

  const isDesktop = (upMD || upXL) && !downMD;

  return (
    <Container
      {...(isDesktop && { maxWidth: upXL ? "xl" : "lg" })}
      sx={{
        ...(downMD && { px: { xs: 2, sm: 4, md: 0 } }),
        ...(sx as object),
      }}
    >
      {children}
    </Container>
  );
}
