"use client";

import NextLink from "next/link";
import { styled, useTheme } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Link from "@mui/material/Link";
import useScrollTrigger from "@mui/material/useScrollTrigger";

import { ContainerWrapper } from "./ContainerWrapper";
import { ButtonAnimationWrapper } from "./ButtonAnimationWrapper";
import { ThemeModeToggle } from "./ThemeModeToggle";
import { Wordmark } from "@/components/Wordmark";
import { withAlpha } from "@/lib/colorUtils";

export const navbarHeight = { xs: 64, sm: 72, md: 84 };

// Override the media queries injected by theme.mixins.toolbar (SaasAble Navbar10).
const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  "@media all": {
    minHeight: navbarHeight.md,
    paddingLeft: 0,
    paddingRight: 0,
  },
  paddingTop: theme.spacing(2),
  paddingBottom: theme.spacing(2),
  [theme.breakpoints.down("md")]: {
    "@media all": { minHeight: navbarHeight.sm },
  },
  [theme.breakpoints.down("sm")]: {
    "@media all": { minHeight: navbarHeight.xs },
    paddingTop: theme.spacing(1.5),
    paddingBottom: theme.spacing(1.5),
  },
}));

/**
 * Fixed navbar (SaasAble Navbar10 pattern): transparent at the top, elevates
 * onto `background.paper` once the page scrolls.
 */
export function SiteNavbar({ cta = true }: { cta?: boolean }) {
  const theme = useTheme();
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 0 });

  return (
    <>
      <AppBar
        component="nav"
        color="inherit"
        sx={{
          boxShadow: "none",
          bgcolor: "transparent",
          backgroundImage: "none",
          ...(trigger && {
            bgcolor: "background.paper",
            boxShadow: `${withAlpha(theme.vars!.palette.text.primary, 0.08)} 0px 12px 16px -4px, ${withAlpha(theme.vars!.palette.text.primary, 0.03)} 0px 4px 6px -2px`,
          }),
        }}
      >
        <StyledToolbar>
          <ContainerWrapper sx={{ width: 1 }}>
            <Stack
              direction="row"
              sx={{ alignItems: "center", justifyContent: "space-between", width: 1 }}
            >
              <Link
                component={NextLink}
                href="/"
                aria-label="WealthConnect home"
                sx={{ display: "inline-flex" }}
              >
                <Wordmark />
              </Link>
              <Stack direction="row" sx={{ alignItems: "center", gap: { xs: 1, sm: 1.5 } }}>
                <ThemeModeToggle />
                {cta && (
                  // Hidden on phones (< sm) to avoid a cramped/overflowing bar —
                  // the hero already has a prominent "Check your score" CTA.
                  <Box sx={{ display: { xs: "none", sm: "block" } }}>
                    <ButtonAnimationWrapper>
                      <Button
                        component={NextLink}
                        href="/assess"
                        variant="contained"
                        color="primary"
                        size="small"
                      >
                        Check your score
                      </Button>
                    </ButtonAnimationWrapper>
                  </Box>
                )}
              </Stack>
            </Stack>
          </ContainerWrapper>
        </StyledToolbar>
      </AppBar>
      {/* Spacer under the fixed bar */}
      <StyledToolbar />
    </>
  );
}
