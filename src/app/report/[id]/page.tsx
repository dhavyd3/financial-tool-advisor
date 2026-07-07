import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRepo } from "@/lib/repo";
import { loadTemplate } from "@/modules/templates/loader";
import { zoneById, toRadarData } from "@/modules/report/radar";
import { Wordmark } from "@/components/Wordmark";
import { GlassPanel } from "@/components/GlassPanel";
import { ScoreReveal } from "@/components/ScoreReveal";
import { PillarRadar } from "@/components/PillarRadar";
import { ScoreCard } from "@/components/ScoreCard";
import { PlanSection } from "@/components/PlanSection";
import { ShareBar } from "@/components/ShareBar";

export const runtime = "nodejs";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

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

  const shareUrl = referral
    ? `${appUrl}/s/${referral.code}`
    : `${appUrl}/assess`;
  const shareText = `${template.copy.shareBody} My score: ${assessment.totalScore}/100 (${zone.name}).`;

  return (
    <main className="mx-auto w-full max-w-lg px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-6xl">
      <header className="flex items-center justify-between py-6">
        <Link href="/">
          <Wordmark size="sm" />
        </Link>
        <Link href="/privacy" className="text-sm text-muted hover:text-ink">
          Privacy
        </Link>
      </header>

      {/* On laptop: two columns — visuals (score + radar) | plan + share.
          On phone/tablet: a single stacked column. */}
      <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        {/* Left column: the visuals */}
        <div>
          {/* Score reveal */}
          <section className="pt-2 text-center">
            <p className="mb-1 text-sm text-muted">
              {template.copy.reportHeadline}
            </p>
            <ScoreReveal
              score={assessment.totalScore}
              zoneName={zone.name}
              zoneColor={zone.color}
            />
            <p className="mx-auto mt-4 max-w-sm text-[14px] leading-relaxed text-muted">
              {zone.message}
            </p>
          </section>

          {/* Radar */}
          <section className="mt-8">
            <GlassPanel className="p-4 pt-6">
              <h2 className="mb-1 px-2 font-display text-lg font-semibold">
                Your five pillars
              </h2>
              <PillarRadar data={radar} />
            </GlassPanel>
          </section>
        </div>

        {/* Right column: plan + shareable card */}
        <div className="mt-8 lg:mt-2">
          {/* AI / template plan */}
          <section>
            <PlanSection
              assessmentId={assessment.id}
              intro={template.copy.planIntro}
            />
          </section>

          {/* Share */}
          <section className="mt-10">
            <h2 className="mb-3 font-display text-lg font-semibold">
              Share your Report Card
            </h2>
            <div className="mb-4">
              <ScoreCard
                score={assessment.totalScore}
                zoneName={zone.name}
                zoneColor={zone.color}
                pillars={pillars}
              />
            </div>
            <ShareBar
              url={shareUrl}
              text={shareText}
              title={template.copy.shareTitle}
            />
          </section>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link href="/assess" className="text-sm text-violet-soft underline">
          Retake the check
        </Link>
      </div>
    </main>
  );
}
