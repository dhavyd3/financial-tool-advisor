/** The WealthConnect wordmark: a violet→gold growth spark + gradient type. */
export function Wordmark({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = size === "lg" ? 34 : size === "sm" ? 22 : 28;
  const text =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark px={dims} />
      <span className={`font-display font-semibold tracking-tight ${text}`}>
        <span className="text-ink">Wealth</span>
        <span className="text-gradient">Connect</span>
      </span>
    </span>
  );
}

/** Standalone growth-spark mark (also mirrored by the generated PWA icons). */
export function Mark({ px = 28 }: { px?: number }) {
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="wc-g" x1="0" y1="100" x2="100" y2="0">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#F5C451" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="26" fill="#0E0A1A" />
      <rect
        width="100"
        height="100"
        rx="26"
        fill="none"
        stroke="rgba(255,255,255,0.10)"
      />
      <g fill="url(#wc-g)">
        <rect x="26" y="58" width="12" height="24" rx="6" />
        <rect x="44" y="44" width="12" height="38" rx="6" />
        <rect x="62" y="28" width="12" height="54" rx="6" />
      </g>
      <circle cx="68" cy="22" r="6" fill="#F5C451" />
    </svg>
  );
}
