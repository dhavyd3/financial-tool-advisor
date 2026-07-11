"use client";

import NextLink from "next/link";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { ContainerWrapper } from "./ContainerWrapper";
import { Wordmark } from "@/components/Wordmark";

/** Compact footer strip (SaasAble Footer7-inspired, trimmed). */
export function SiteFooter() {
  return (
    <ContainerWrapper sx={{ mt: { xs: 4, sm: 5, md: 6 } }}>
      <Divider />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          py: { xs: 3, md: 4 },
        }}
      >
        <Stack sx={{ gap: 1 }}>
          <Wordmark size="sm" />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Your financial health, in 60 seconds. Free &amp; private.
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ alignItems: "center", gap: 3 }}>
          <Link
            component={NextLink}
            href="/assess"
            variant="caption2"
            sx={{ color: "text.primary" }}
          >
            Check your score
          </Link>
          <Link
            component={NextLink}
            href="/privacy"
            variant="caption2"
            sx={{ color: "text.primary" }}
          >
            Privacy
          </Link>
        </Stack>
      </Stack>
      <Typography variant="caption" sx={{ display: "block", color: "text.secondary", pb: 3 }}>
        © {new Date().getFullYear()} WealthConnect · Kampala, Uganda
      </Typography>
    </ContainerWrapper>
  );
}
