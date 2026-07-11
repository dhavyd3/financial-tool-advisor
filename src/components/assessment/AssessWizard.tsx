"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AnimatePresence, motion } from "framer-motion";

import type { Template } from "@/modules/templates/schema";
import { isLastQuestion } from "@/modules/assessment/machine";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ConsentStep } from "./ConsentStep";
import { QuestionCard } from "./QuestionCard";
import { ProgressHeader } from "./ProgressHeader";
import { WizardSkeleton } from "./WizardSkeleton";
import { slideVariants, slideTransition } from "./slide";

/** Guaranteed minimum time the entry skeleton stays visible. */
const BOOT_MS = 700;

type Phase = "boot" | "consent" | "quiz" | "submitting";

/**
 * The interactive card wizard replacing the chat-style quiz. One question at a
 * time: answering slides the current card out to the left while the next
 * slides in from the right. Scoring, consent and the POST body are identical
 * to the previous flow — only the presentation changed.
 */
export function AssessWizard({ template }: { template: Template }) {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("boot");
  const [step, setStep] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const answersRef = useRef<Record<string, string>>({});
  const consentAtRef = useRef<string>("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const t = setTimeout(() => {
      if (mountedRef.current) {
        setPhase((p) => (p === "boot" ? "consent" : p));
      }
    }, BOOT_MS);
    return () => {
      mountedRef.current = false;
      clearTimeout(t);
    };
  }, []);

  const begin = useCallback(() => {
    consentAtRef.current = new Date().toISOString();
    setPhase("quiz");
    setStep(0);
  }, []);

  const finish = useCallback(
    async (finalAnswers: Record<string, string>) => {
      setPhase("submitting");
      setError(null);
      try {
        const res = await fetch("/api/assess", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: template.id,
            answers: finalAnswers,
            consentAt: consentAtRef.current,
          }),
        });
        if (!res.ok) throw new Error(`assess failed: ${res.status}`);
        const data = (await res.json()) as { id: string };
        router.push(`/report/${data.id}`);
      } catch {
        if (!mountedRef.current) return;
        setPhase("quiz");
        setError("Couldn't save your result. Please tap an answer to retry.");
      }
    },
    [template, router],
  );

  const handleAnswer = useCallback(
    (optionId: string) => {
      const i = step;
      const q = template.questions[i];
      const next = { ...answersRef.current, [q.id]: optionId };
      answersRef.current = next;
      setAnsweredCount(Object.keys(next).length);
      setError(null);

      if (isLastQuestion(template, i)) {
        finish(next);
      } else {
        setStep(i + 1);
      }
    },
    [step, template, finish],
  );

  const total = template.questions.length;
  const stepKey =
    phase === "quiz" ? template.questions[step].id : phase;

  return (
    <Box
      sx={{
        maxWidth: 560,
        mx: "auto",
        px: { xs: 2, sm: 0 },
        py: { xs: 3, sm: 5 },
        minHeight: { xs: "calc(100dvh - 220px)", md: 560 },
      }}
    >
      {phase === "quiz" && (
        <ProgressHeader current={step + 1} answered={answeredCount} total={total} />
      )}
      {phase === "submitting" && (
        <ProgressHeader current={total} answered={total} total={total} />
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 4 }}>
          {error}
        </Alert>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stepKey}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={slideTransition}
        >
          {phase === "boot" && <WizardSkeleton />}
          {phase === "consent" && <ConsentStep onAccept={begin} />}
          {phase === "quiz" && (
            <QuestionCard template={template} index={step} onAnswer={handleAnswer} />
          )}
          {phase === "submitting" && <ProcessingCard />}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}

/** Skeleton "processing" state shown while the score is computed server-side. */
function ProcessingCard() {
  return (
    <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
        <CircularProgress size={22} thickness={5} />
        <Typography variant="h5">Processing your answers…</Typography>
      </Stack>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Scoring your five pillars and preparing your report.
      </Typography>
      <Stack sx={{ gap: 1.5, mt: 3 }}>
        <Skeleton variant="rounded" height={120} sx={{ borderRadius: 6 }} />
        <Skeleton variant="rounded" height={20} width="70%" sx={{ borderRadius: 100 }} />
        <Skeleton variant="rounded" height={20} width="50%" sx={{ borderRadius: 100 }} />
      </Stack>
    </GraphicsCard>
  );
}
