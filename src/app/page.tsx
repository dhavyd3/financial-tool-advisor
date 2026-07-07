import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { GlassPanel } from "@/components/GlassPanel";
import { getRepo } from "@/lib/repo";

export default async function LandingPage() {
  const template = (await getRepo().getDefaultTemplate()).config;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-5 md:max-w-3xl md:px-8 lg:max-w-5xl">
      <header className="flex items-center justify-between py-6">
        <Wordmark />
        <Link
          href="/privacy"
          className="text-sm text-muted transition hover:text-ink"
        >
          Privacy
        </Link>
      </header>

      <section className="flex flex-1 flex-col justify-center py-8 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
        {/* Left column: hero copy + CTA */}
        <div>
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-white/5 px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-zone-strong" />
            Free · Private · 60 seconds
          </span>

          <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Know your
            <br />
            <span className="text-gradient">Financial Health</span>
            <br />
            in one minute.
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted lg:text-base">
            Answer 5 quick questions and get a 0–100 score across five pillars —{" "}
            {template.pillars.map((p) => p.name).join(", ")} — plus a focused
            12-month plan to improve it.
          </p>

          <Link
            href="/assess"
            className="btn-gold mt-8 w-full text-base sm:w-auto"
          >
            Check your score →
          </Link>
        </div>

        {/* Right column on desktop: feature cards (3-across on tablet) */}
        <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3 lg:mt-0 lg:grid-cols-1">
          <FeatureRow
            title="A score you can act on"
            body="See exactly which pillar is holding you back — and the first move to fix it."
          />
          <FeatureRow
            title="Share your Report Card"
            body="Send your result to friends. Anyone who checks theirs from your link is credited to you."
          />
          <FeatureRow
            title="Your data stays yours"
            body="We ask for consent before storing anything, in line with Uganda's Data Protection Act."
          />
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-muted">
        WealthConnect · Kampala · Financial Health Scoring
      </footer>
    </main>
  );
}

function FeatureRow({ title, body }: { title: string; body: string }) {
  return (
    <GlassPanel className="p-4">
      <p className="font-display text-[15px] font-medium text-ink">{title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">{body}</p>
    </GlassPanel>
  );
}
