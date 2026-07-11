import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { getRepo } from "@/lib/repo";
import { requestBaseUrl } from "@/lib/appUrl";
import { loadTemplate } from "@/modules/templates/loader";
import { zoneById, toRadarData } from "@/modules/report/radar";
import { zoneColorVar } from "@/lib/zoneColor";
import { SiteNavbar } from "@/components/ui/SiteNavbar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ScoreReveal } from "@/components/ScoreReveal";
import { PillarRadar } from "@/components/PillarRadar";
import { ScoreCard } from "@/components/ScoreCard";
import { PlanSection } from "@/components/PlanSection";
import { ShareBar } from "@/components/ShareBar";
import { ImproveGate } from "@/components/report/ImproveGate";

export const runtime = "nodejs";

async function loadReport(id: string) {
  const repo = getRepo();
  const assessment = await repo.getAssessment(id);
  if (!assessment) return null;
  const templateRecord =
    (await repo.getTemplate(assessment.templateId)) ??
    (await repo.getDefaultTemplate());
  const template = loadTemplate(templateRecord.config);
  const zone = zoneById(template, assessment.zone);
  const referral = await repo.getReferralByAssessment(assessment.id);
  return { assessment, template, zone, referral };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await loadReport(id);
  if (!data) return { title: "Report" };
  const title = `I scored ${data.assessment.totalScore}/100 — ${data.zone.name}`;
  const description =
    "See my Financial Health Report Card, then check yours free in 60 seconds with WealthConnect.";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: `/og/${id}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/${id}`],
    },
  };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await loadReport(id);
  if (!data) notFound();
  const { assessment, template, zone, referral } = data;

  const radar = toRadarData(template, assessment.pillarScores);
  const pillars = template.pillars.map((p) => ({
    name: p.name,
    value: assessment.pillarScores[p.id] ?? 0,
    max: p.max,
  }));

  // Absolute URL of the current deployment (localhost, Vercel preview, or
  // production) so shared links are real, clickable https URLs — never localhost.
  const appUrl = await requestBaseUrl();
  const shareUrl = referral
    ? `${appUrl}/s/${referral.code}`
    : `${appUrl}/assess`;
  const shareText = `${template.copy.shareBody} My score: ${assessment.totalScore}/100 (${zone.name}).`;
  const zoneColor = zoneColorVar(zone.id);

  return (
    <Box sx={{ position: "relative", overflowX: "hidden" }}>
      <SiteNavbar cta={false} />
      <main>
        <ContainerWrapper sx={{ py: { xs: 2, sm: 3 } }}>
          {/* Laptop: visuals (score + radar) | plan + share. Phone: stacked. */}
          <Grid container spacing={{ xs: 4, lg: 5 }} sx={{ alignItems: "flex-start" }}>
            {/* Left column: the visuals */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Stack sx={{ alignItems: "center", textAlign: "center", pt: 1 }}>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                  {template.copy.reportHeadline}
                </Typography>
                <ScoreReveal
                  score={assessment.totalScore}
                  zoneName={zone.name}
                  zoneColor={zoneColor}
                />
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", maxWidth: 420, mt: 3 }}
                >
                  {zone.message}
                </Typography>
              </Stack>

              <GraphicsCard sx={{ mt: 4, p: { xs: 2, sm: 3 } }}>
                <Typography variant="h5" component="h2" sx={{ px: 1, mb: 1 }}>
                  Your five pillars
                </Typography>
                <PillarRadar data={radar} />
              </GraphicsCard>
            </Grid>

            {/* Right column: improve gate -> plan + shareable card */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <ImproveGate
                assessmentId={assessment.id}
                outcome={assessment.outcome}
                share={
                  <Stack sx={{ gap: 2 }}>
                    <Typography variant="h5" component="h2">
                      Share your Report Card
                    </Typography>
                    <ScoreCard
                      score={assessment.totalScore}
                      zoneName={zone.name}
                      zoneColor={zone.color}
                      pillars={pillars}
                    />
                    <ShareBar
                      url={shareUrl}
                      text={shareText}
                      title={template.copy.shareTitle}
                    />
                  </Stack>
                }
              >
                <PlanSection
                  assessmentId={assessment.id}
                  intro={template.copy.planIntro}
                />
              </ImproveGate>
            </Grid>
          </Grid>

          <Stack sx={{ alignItems: "center", mt: 6 }}>
            <Link
              component={NextLink}
              href="/assess"
              variant="caption2"
              sx={{ color: "primary.main", textDecoration: "underline" }}
            >
              Retake the check
            </Link>
          </Stack>
        </ContainerWrapper>
      </main>
      <SiteFooter />
    </Box>
  );
}
