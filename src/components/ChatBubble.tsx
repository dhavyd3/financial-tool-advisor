"use client";

import { motion } from "framer-motion";
import type { ChatMessage } from "@/modules/assessment/machine";

/** A single persistent chat bubble. System bubbles sit left; user answers right. */
export function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isReaction = message.role === "system" && message.variant === "reaction";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      {isUser ? (
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-violet-grad px-4 py-2.5 text-[15px] font-medium text-ink shadow-glow">
          {message.text}
        </div>
      ) : isReaction ? (
        <div className="max-w-[88%] rounded-2xl rounded-tl-sm border-l-2 border-violet-soft/70 bg-white/[0.03] px-4 py-3 text-[14px] leading-relaxed text-muted">
          {message.text}
        </div>
      ) : (
        <div className="glass max-w-[88%] rounded-2xl rounded-tl-sm px-4 py-3 text-[15px] leading-relaxed text-ink">
          {message.text}
        </div>
      )}
    </motion.div>
  );
}
