"use client";

import { useState, type ReactNode } from "react";
import NextLink from "next/link";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";
import { IconHeartCheck } from "@tabler/icons-react";

import type { AssessmentOutcome } from "@/lib/repo/types";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";
import { ContactForm } from "./ContactForm";
import { slideVariants, slideTransition } from "@/components/assessment/slide";

type GateState = "ask" | "form" | "unlocked" | "declined";

/**
 * The improve step between the score and the plan. Existing leads see the plan
 * (children) + share block immediately; everyone else is asked "Do you want to
 * improve your financial status?" — YES collects contact details then unlocks
 * the plan, NO records the decline and shows a thank-you with the sharing links
 * and a manual "Back to home" button (no auto-redirect). The plan nodes only
 * MOUNT after unlocking, so no plan is generated for declined users.
 */
export function ImproveGate({
  assessmentId,
  outcome,
  share,
  children,
}: {
  assessmentId: string;
  outcome: AssessmentOutcome;
  /** The "Share your Report Card" block (shown when unlocked AND when declined). */
  share: ReactNode;
  children: ReactNode;
}) {
  const [state, setState] = useState<GateState>(
    outcome === "lead" ? "unlocked" : "ask",
  );

  const decline = () => {
    // Fire-and-forget: the thank-you shouldn't hang on the network.
    fetch(`/api/assess/${assessmentId}/decline`, { method: "POST" }).catch(() => {});
    setState("declined");
  };

  if (state === "unlocked") {
    return (
      <motion.div
        variants={slideVariants}
        initial={outcome === "lead" ? false : "enter"}
        animate="center"
        transition={slideTransition}
      >
        <Stack sx={{ gap: 5 }}>
          {children}
          {share}
        </Stack>
      </motion.div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={state}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={slideTransition}
      >
        {state === "ask" && (
          <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography variant="h3" component="h2">
              Do you want to improve your financial status?
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mt: 1.5 }}>
              We&apos;ll show you a focused 12-month plan built from your five
              pillars — starting with your biggest gap.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} sx={{ gap: 1.5, mt: 3 }}>
              <ButtonAnimationWrapper style={{ flexGrow: 1 }}>
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={() => setState("form")}
                >
                  Yes, show me how
                </Button>
              </ButtonAnimationWrapper>
              <ButtonAnimationWrapper style={{ flexGrow: 1 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="secondary"
                  sx={{ color: "text.primary", borderColor: "divider" }}
                  onClick={decline}
                >
                  No, thanks
                </Button>
              </ButtonAnimationWrapper>
            </Stack>
          </GraphicsCard>
        )}

        {state === "form" && (
          <ContactForm assessmentId={assessmentId} onSuccess={() => setState("unlocked")} />
        )}

        {state === "declined" && (
          <Stack sx={{ gap: 4 }}>
            <GraphicsCard sx={{ p: { xs: 3, sm: 4 }, textAlign: "center" }}>
              <Stack sx={{ alignItems: "center", gap: 1.5 }}>
                <Typography component="span" sx={{ display: "flex", color: "success.main" }}>
                  <IconHeartCheck size={44} stroke={1.5} />
                </Typography>
                <Typography variant="h4" component="h2">
                  Thanks for checking your score
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  You can come back and retake the check any time. Before you go,
                  share your result with someone who&apos;d find it useful.
                </Typography>
              </Stack>
            </GraphicsCard>

            {share}

            <Divider />
            <Stack sx={{ alignItems: "center" }}>
              <ButtonAnimationWrapper>
                <Button component={NextLink} href="/" variant="contained" color="primary">
                  Back to home
                </Button>
              </ButtonAnimationWrapper>
            </Stack>
          </Stack>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
