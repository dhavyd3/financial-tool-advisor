import { type ReactNode } from "react";

/** A glass surface wrapper. `strong` bumps opacity for foreground panels. */
export function GlassPanel({
  children,
  className = "",
  strong = false,
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl ${strong ? "glass-strong" : "glass"} ${className}`}
    >
      {children}
    </div>
  );
}
