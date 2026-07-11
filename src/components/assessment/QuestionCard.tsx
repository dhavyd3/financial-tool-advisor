"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import Fade from "@mui/material/Fade";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { IconMessageHeart } from "@tabler/icons-react";

import type { Template } from "@/modules/templates/schema";
import { pickReaction } from "@/modules/scoring/engine";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";

/** How long the empathetic micro-reaction stays visible before advancing. */
const REACTION_MS = 950;

/**
 * One question as a card: prompt + stacked pill options. Picking an option
 * locks the card, shows the config-driven reaction strip briefly, then
 * advances (the parent slides in the next card).
 */
export function QuestionCard({
  template,
  index,
  onAnswer,
}: {
  template: Template;
  index: number;
  /** Called once the reaction has been shown; answer already chosen. */
  onAnswer: (optionId: string) => void;
}) {
  const question = template.questions[index];
  const [selected, setSelected] = useState<string | null>(null);
  const [reaction, setReaction] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const choose = (optionId: string) => {
    if (selected) return;
    setSelected(optionId);
    setReaction(pickReaction(question, optionId));
    timerRef.current = setTimeout(() => onAnswer(optionId), REACTION_MS);
  };

  return (
    <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
      <Typography variant="h4" component="h2">
        {question.prompt}
      </Typography>

      <Stack sx={{ gap: 1.5, mt: 3 }}>
        {question.options.map((option) => (
          <ButtonAnimationWrapper key={option.id}>
            <Button
              fullWidth
              variant={selected === option.id ? "contained" : "outlined"}
              color={selected === option.id ? "primary" : "secondary"}
              disabled={Boolean(selected) && selected !== option.id}
              onClick={() => choose(option.id)}
              sx={{
                justifyContent: "flex-start",
                textAlign: "left",
                color: selected === option.id ? undefined : "text.primary",
                borderColor: "divider",
              }}
            >
              {option.label}
            </Button>
          </ButtonAnimationWrapper>
        ))}
      </Stack>

      <Fade in={Boolean(reaction)} timeout={250}>
        <Stack
          direction="row"
          sx={{
            mt: 2.5,
            gap: 1,
            alignItems: "flex-start",
            minHeight: 24,
            color: "primary.main",
          }}
        >
          {reaction && (
            <>
              <IconMessageHeart size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {reaction}
              </Typography>
            </>
          )}
        </Stack>
      </Fade>
    </GraphicsCard>
  );
}
