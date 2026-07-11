"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "framer-motion";

/** SaasAble press feedback: spring scale-down on tap. */
export function ButtonAnimationWrapper({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      tabIndex={-1}
      style={style}
    >
      {children}
    </motion.div>
  );
}
