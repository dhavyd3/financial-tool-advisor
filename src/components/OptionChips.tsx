"use client";

import { motion } from "framer-motion";
import type { Question } from "@/modules/templates/schema";

/**
 * The answer options for the current question, rendered as tappable chips
 * inside the flow. Choosing one becomes the user's answer bubble.
 */
export function OptionChips({
  question,
  onSelect,
  disabled = false,
}: {
  question: Question;
  onSelect: (optionId: string) => void;
  disabled?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.05 }}
      className="flex flex-col gap-2 pl-2"
    >
      {question.options.map((opt, i) => (
        <motion.button
          key={opt.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(opt.id)}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, delay: 0.05 + i * 0.05 }}
          className="chip disabled:cursor-not-allowed disabled:opacity-50"
        >
          {opt.label}
        </motion.button>
      ))}
    </motion.div>
  );
}
