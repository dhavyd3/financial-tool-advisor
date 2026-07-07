import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { GlassPanel } from "@/components/GlassPanel";

export const metadata: Metadata = {
  title: "Privacy Notice",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-5 py-8 md:max-w-2xl lg:max-w-3xl">
      <header className="mb-6 flex items-center justify-between">
        <Link href="/">
          <Wordmark size="sm" />
        </Link>
        <Link href="/" className="text-sm text-muted hover:text-ink">
          ← Home
        </Link>
      </header>

      <GlassPanel strong className="p-6">
        <h1 className="font-display text-2xl font-semibold">Privacy Notice</h1>
        <p className="mt-2 text-xs text-muted">
          Aligned with the Uganda Data Protection &amp; Privacy Act, 2019.
        </p>

        <div className="mt-6 space-y-5 text-[14px] leading-relaxed text-muted">
          <Section title="What we collect">
            Your answers to the 5 assessment questions, the score we compute from
            them, and — if you arrived from a share link — the referral code that
            sent you. We do not ask for your name, phone number, or email in this
            MVP.
          </Section>
          <Section title="Why we collect it">
            Solely to generate and show your Financial Health report, and to
            credit referrals back to the person who shared with you. This is the
            lawful basis of your explicit consent, which we request before
            storing anything.
          </Section>
          <Section title="Your consent">
            We show a clear opt-in before the quiz begins. Nothing is stored until
            you tick it. You may simply not proceed if you do not consent.
          </Section>
          <Section title="Sharing">
            When you share your report, you choose the recipient in WhatsApp,
            Telegram, Facebook or X. We never auto-send messages or access your
            contacts — that is a browser privacy boundary we respect.
          </Section>
          <Section title="Retention & your rights">
            Reports are accessed by their own unique link. Under the Act you have
            the right to access, correct, or request deletion of your data.
            Contact the WealthConnect team to exercise these rights.
          </Section>
          <Section title="Storage">
            In local/demo mode your data is stored on the server running this app.
            In production it is stored in a Supabase (Postgres) database with
            row-level security enabled.
          </Section>
        </div>
      </GlassPanel>

      <div className="mt-6 text-center">
        <Link href="/assess" className="btn-violet">
          Take the check →
        </Link>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-[15px] font-medium text-ink">{title}</h2>
      <p className="mt-1">{children}</p>
    </div>
  );
}
