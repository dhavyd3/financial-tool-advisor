"use client";

import { motion } from "framer-motion";

/** A system "typing…" bubble with three softly bouncing dots. */
export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex justify-start"
    >
      <div className="glass flex items-center gap-1.5 rounded-2xl rounded-tl-sm px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-violet-soft"
            style={{
              animation: "typing-bounce 1.2s infinite ease-in-out",
              animationDelay: `${i * 0.16}s`,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
