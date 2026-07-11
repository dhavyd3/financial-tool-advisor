/**
 * Shared step transition: the leaving card slides out to the LEFT while the
 * entering card slides in from the RIGHT (used by the quiz wizard and the
 * report improve-gate for consistency).
 */
export const slideVariants = {
  enter: { x: 90, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -90, opacity: 0 },
};

export const slideTransition = {
  x: { type: "spring", stiffness: 320, damping: 32 },
  opacity: { duration: 0.18 },
} as const;
