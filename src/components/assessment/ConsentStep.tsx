"use client";

import { useState } from "react";
import NextLink from "next/link";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";

/**
 * Consent checkpoint shown BEFORE any personal data is stored (Uganda Data
 * Protection & Privacy Act, 2019): explicit opt-in + a short notice with a
 * link to the full privacy page. The quiz cannot start until this is accepted.
 */
export function ConsentStep({ onAccept }: { onAccept: () => void }) {
  const [checked, setChecked] = useState(false);

  return (
    <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
      <Typography variant="h4">Before we start — your data</Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1.5 }}>
        WealthConnect stores your answers and score only to show your report
        and let you share it. We ask for your consent first, as required by
        Uganda&apos;s Data Protection &amp; Privacy Act (2019). We never sell
        your data, and there&apos;s no sign-up.
      </Typography>

      <Stack
        sx={{
          mt: 3,
          p: 2,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <FormControlLabel
          control={
            <Checkbox
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              slotProps={{ input: { "aria-label": "Consent to storing answers" } }}
            />
          }
          label={
            <Typography variant="body2">
              I consent to WealthConnect storing my answers to generate my
              Financial Health report.
            </Typography>
          }
          sx={{ alignItems: "flex-start", m: 0, gap: 1 }}
        />
      </Stack>

      <ButtonAnimationWrapper style={{ marginTop: 24 }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="medium"
          disabled={!checked}
          onClick={onAccept}
        >
          Start my check
        </Button>
      </ButtonAnimationWrapper>

      <Typography variant="caption" sx={{ display: "block", textAlign: "center", color: "text.secondary", mt: 2 }}>
        Read the full{" "}
        <Link component={NextLink} href="/privacy" sx={{ color: "primary.main", textDecoration: "underline" }}>
          privacy notice
        </Link>
        .
      </Typography>
    </GraphicsCard>
  );
}
