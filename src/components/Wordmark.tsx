import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/** The WealthConnect wordmark: growth-spark mark + two-tone type. */
export function Wordmark({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const dims = size === "lg" ? 34 : size === "sm" ? 22 : 28;
  const fontSize = size === "lg" ? 24 : size === "sm" ? 16 : 20;

  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1.25 }}>
      <Mark px={dims} />
      <Typography
        component="span"
        sx={{
          fontFamily: "var(--font-archivo), sans-serif",
          fontWeight: 600,
          letterSpacing: "-0.02em",
          fontSize,
          color: "text.primary",
          whiteSpace: "nowrap",
        }}
      >
        Wealth
        <Box component="span" sx={{ color: "primary.main" }}>
          Connect
        </Box>
      </Typography>
    </Box>
  );
}

/** Standalone growth-spark mark (recolored to the Material 3 blue ramp). */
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
          <stop offset="0" stopColor="#006397" />
          <stop offset="1" stopColor="#92CCFF" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="26" fill="#001D31" />
      <g fill="url(#wc-g)">
        <rect x="26" y="58" width="12" height="24" rx="6" />
        <rect x="44" y="44" width="12" height="38" rx="6" />
        <rect x="62" y="28" width="12" height="54" rx="6" />
      </g>
      <circle cx="68" cy="22" r="6" fill="#92CCFF" />
    </svg>
  );
}
