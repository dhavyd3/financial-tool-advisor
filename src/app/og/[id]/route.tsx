import { ImageResponse } from "next/og";
import { getRepo } from "@/lib/repo";
import { loadTemplate } from "@/modules/templates/loader";
import { zoneById } from "@/modules/report/radar";

/**
 * Dynamic share image (the "Financial Health Report Card"). Rendered with
 * next/og's ImageResponse on the NODE runtime — deliberately not edge — so it
 * can read the swappable repository layer (the file repo needs Node fs; the
 * Supabase repo works on either). This is the image referenced by the report
 * page's og:image / twitter:image tags, so it appears as a rich preview when a
 * report link is shared to WhatsApp/social. See documentation/architecture.md.
 */
export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 };

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const repo = getRepo();
  const assessment = await repo.getAssessment(id);

  // Fall back to a generic branded card if the id is unknown.
  const template = assessment
    ? loadTemplate(
        (
          (await repo.getTemplate(assessment.templateId)) ??
          (await repo.getDefaultTemplate())
        ).config,
      )
    : loadTemplate((await repo.getDefaultTemplate()).config);

  const zone = assessment
    ? zoneById(template, assessment.zone)
    : template.zones[template.zones.length - 1];
  const score = assessment?.totalScore ?? 0;

  const pillars = template.pillars.map((p) => ({
    name: p.name,
    value: assessment ? (assessment.pillarScores[p.id] ?? 0) : 0,
    max: p.max,
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "64px",
          background:
            "linear-gradient(150deg, #150F2A 0%, #0B0B12 65%)",
          color: "#F5F5F7",
          fontFamily: "sans-serif",
        }}
      >
        {/* Header: wordmark + zone chip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                display: "flex",
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "linear-gradient(135deg,#8B5CF6,#F5C451)",
              }}
            />
            <div style={{ display: "flex", fontSize: "34px", fontWeight: 700 }}>
              WealthConnect
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "9999px",
              fontSize: "26px",
              fontWeight: 600,
              color: zone.color,
              background: `${zone.color}22`,
            }}
          >
            {zone.name}
          </div>
        </div>

        {/* Score */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "22px",
            marginTop: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "200px",
              fontWeight: 800,
              lineHeight: 1,
              color: "#F5C451",
            }}
          >
            {score}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "40px",
              color: "#A1A1AA",
              paddingBottom: "24px",
            }}
          >
            / 100 Financial Health
          </div>
        </div>

        {/* Pillars */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "48px",
          }}
        >
          {pillars.map((p) => (
            <div
              key={p.name}
              style={{ display: "flex", alignItems: "center", gap: "24px" }}
            >
              <div
                style={{
                  display: "flex",
                  width: "220px",
                  fontSize: "26px",
                  color: "#A1A1AA",
                }}
              >
                {p.name}
              </div>
              <div
                style={{
                  display: "flex",
                  flex: 1,
                  height: "22px",
                  borderRadius: "9999px",
                  background: "rgba(255,255,255,0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: `${(p.value / p.max) * 100}%`,
                    height: "22px",
                    borderRadius: "9999px",
                    background: "linear-gradient(90deg,#8B5CF6,#F5C451)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            marginTop: "auto",
            fontSize: "28px",
            color: "#A78BFA",
          }}
        >
          Check your Financial Health free in 60 seconds →
        </div>
      </div>
    ),
    SIZE,
  );
}
