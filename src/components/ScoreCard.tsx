import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Mark } from "./Wordmark";

export interface ScoreCardPillar {
  name: string;
  value: number;
  max: number;
}

/**
 * The shareable "Financial Health Report Card" as an on-page preview. It stays
 * DARK in both themes because it mirrors the /og/[id] social image — so it
 * uses fixed colors (and the raw template zone hex), not theme variables.
 */
export function ScoreCard({
  score,
  zoneName,
  zoneColor,
  pillars,
}: {
  score: number;
  zoneName: string;
  /** Raw zone hex from the template config (designed for a dark background). */
  zoneColor: string;
  pillars: ScoreCardPillar[];
}) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 6,
        p: 3,
        background: "linear-gradient(160deg, #04263C 0%, #001D31 70%)",
        border: "1px solid rgba(255,255,255,0.10)",
      }}
    >
      <Box
        aria-hidden
        sx={{
          pointerEvents: "none",
          position: "absolute",
          right: -64,
          top: -64,
          width: 192,
          height: 192,
          borderRadius: "50%",
          filter: "blur(48px)",
          background:
            "radial-gradient(circle, rgba(146,204,255,0.35) 0%, rgba(146,204,255,0) 70%)",
        }}
      />
      <Stack
        direction="row"
        sx={{ position: "relative", alignItems: "center", justifyContent: "space-between" }}
      >
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <Mark px={22} />
          <Typography
            component="span"
            sx={{
              fontFamily: "var(--font-archivo), sans-serif",
              fontWeight: 600,
              fontSize: 16,
              color: "#F5F7FA",
            }}
          >
            Wealth
            <Box component="span" sx={{ color: "#92CCFF" }}>
              Connect
            </Box>
          </Typography>
        </Stack>
        <Box
          component="span"
          sx={{
            borderRadius: 100,
            px: 1.5,
            py: 0.5,
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "var(--font-figtree), sans-serif",
            backgroundColor: `${zoneColor}22`,
            color: zoneColor,
          }}
        >
          {zoneName}
        </Box>
      </Stack>

      <Stack direction="row" sx={{ position: "relative", alignItems: "flex-end", gap: 1, mt: 3 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: "var(--font-archivo), sans-serif",
            fontSize: 60,
            fontWeight: 700,
            lineHeight: 1,
            color: "#92CCFF",
          }}
        >
          {score}
        </Typography>
        <Typography component="span" sx={{ fontSize: 14, color: "#B7C8DB", mb: 0.5 }}>
          / 100 Financial Health
        </Typography>
      </Stack>

      <Stack sx={{ position: "relative", gap: 1.25, mt: 3.5 }}>
        {pillars.map((p) => (
          <Stack key={p.name} direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
            <Typography
              component="span"
              sx={{ width: 96, flexShrink: 0, fontSize: 12, color: "#B7C8DB" }}
            >
              {p.name}
            </Typography>
            <Box
              sx={{
                height: 8,
                flexGrow: 1,
                overflow: "hidden",
                borderRadius: 100,
                bgcolor: "rgba(255,255,255,0.10)",
              }}
            >
              <Box
                sx={{
                  height: 1,
                  borderRadius: 100,
                  width: `${(p.value / p.max) * 100}%`,
                  background: "linear-gradient(90deg, #006397, #92CCFF)",
                }}
              />
            </Box>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
