import { Wordmark } from "./Wordmark";

export interface ScoreCardPillar {
  name: string;
  value: number;
  max: number;
}

/**
 * The shareable "Financial Health Report Card" as an on-page preview. Visually
 * strong on its own (score, zone, pillar bars, wordmark) — the /og/[id] route
 * renders the same design as a dynamic image for rich social previews.
 */
export function ScoreCard({
  score,
  zoneName,
  zoneColor,
  pillars,
}: {
  score: number;
  zoneName: string;
  zoneColor: string;
  pillars: ScoreCardPillar[];
}) {
  return (
    <div
      className="relative overflow-hidden rounded-3xl p-6"
      style={{
        background: "linear-gradient(160deg, #150F2A 0%, #0B0B12 70%)",
        border: "1px solid rgba(255,255,255,0.10)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(139,92,246,0) 70%)",
        }}
      />
      <div className="relative flex items-center justify-between">
        <Wordmark size="sm" />
        <span
          className="rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: `${zoneColor}22`, color: zoneColor }}
        >
          {zoneName}
        </span>
      </div>

      <div className="relative mt-5 flex items-end gap-2">
        <span className="font-display text-6xl font-bold leading-none text-gold">
          {score}
        </span>
        <span className="mb-1.5 text-sm text-muted">/ 100 Financial Health</span>
      </div>

      <div className="relative mt-6 space-y-2.5">
        {pillars.map((p) => (
          <div key={p.name} className="flex items-center gap-3">
            <span className="w-24 shrink-0 text-xs text-muted">{p.name}</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(p.value / p.max) * 100}%`,
                  background: "linear-gradient(90deg, #8B5CF6, #F5C451)",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
