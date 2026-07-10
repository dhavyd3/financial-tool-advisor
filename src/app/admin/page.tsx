import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { GlassPanel } from "@/components/GlassPanel";
import { adminPassword, isAdmin } from "@/lib/admin/auth";
import {
  normalizeFilter,
  OUTCOME_META,
  type LeadRow,
  type OutcomeFilter,
  type QuestionColumn,
} from "@/lib/admin/leads";
import { getLeadData } from "@/lib/admin/query";
import { login, logout } from "./actions";

// Reads the repository + a session cookie: Node runtime, never statically cached.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads dashboard",
  robots: { index: false, follow: false },
};

const fmtDateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Kampala",
});

function fmt(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : fmtDateTime.format(d);
}

/* ------------------------------------------------------------------ states */

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
      <header className="mb-8 flex items-center justify-between">
        <Link href="/">
          <Wordmark size="sm" />
        </Link>
        <span className="text-xs uppercase tracking-widest text-muted">
          Leads dashboard
        </span>
      </header>
      {children}
    </main>
  );
}

function Disabled() {
  return (
    <Shell>
      <GlassPanel strong className="mx-auto max-w-lg p-6">
        <h1 className="font-display text-xl font-semibold">Dashboard disabled</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Set a <code className="text-ink">WC_ADMIN_PASSWORD</code> environment
          variable to enable the private leads dashboard, then reload. Until then
          it stays closed so no personal data can be exposed by accident.
        </p>
      </GlassPanel>
    </Shell>
  );
}

function LoginForm({ error }: { error?: string }) {
  return (
    <Shell>
      <GlassPanel strong className="mx-auto max-w-sm p-6">
        <h1 className="font-display text-xl font-semibold">Client access</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Enter the dashboard password to view collected results.
        </p>
        <form action={login} className="mt-5 space-y-3">
          <input
            type="password"
            name="password"
            autoFocus
            required
            placeholder="Password"
            aria-label="Dashboard password"
            className="w-full rounded-2xl border border-hairline bg-white/[0.04] px-4 py-3 text-ink outline-none focus:border-violet-soft"
          />
          {error === "bad" && (
            <p className="text-sm text-zone-risk">Wrong password. Try again.</p>
          )}
          <button type="submit" className="btn-gold w-full">
            View leads →
          </button>
        </form>
      </GlassPanel>
    </Shell>
  );
}

/* --------------------------------------------------------------- dashboard */

function StatCard({
  label,
  value,
  color,
  active,
  href,
}: {
  label: string;
  value: number;
  color?: string;
  active: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={`rounded-2xl border p-4 transition ${
        active
          ? "border-violet-soft bg-white/[0.06]"
          : "border-hairline bg-white/[0.02] hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex items-center gap-2">
        {color && (
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: color }}
          />
        )}
        <span className="text-xs uppercase tracking-wide text-muted">
          {label}
        </span>
      </div>
      <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
    </Link>
  );
}

function OutcomeBadge({ outcome }: { outcome: LeadRow["outcome"] }) {
  const meta = OUTCOME_META[outcome];
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium"
      style={{
        color: meta.color,
        backgroundColor: `${meta.color}1f`,
        borderColor: `${meta.color}55`,
      }}
      title={meta.blurb}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  );
}

function Cell({ value }: { value: string | null }) {
  return value ? (
    <span className="text-ink">{value}</span>
  ) : (
    <span className="text-muted">—</span>
  );
}

function LeadsTable({
  rows,
  questions,
}: {
  rows: LeadRow[];
  questions: QuestionColumn[];
}) {
  if (rows.length === 0) {
    return (
      <GlassPanel className="p-10 text-center text-muted">
        No entries in this view yet.
      </GlassPanel>
    );
  }

  const th =
    "whitespace-nowrap px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted";
  const td = "whitespace-nowrap px-3 py-2.5 align-top";

  return (
    <div className="overflow-x-auto rounded-2xl border border-hairline">
      <table className="min-w-full border-collapse text-sm">
        <thead className="bg-white/[0.03]">
          <tr>
            <th className={th}>Date</th>
            <th className={th}>Outcome</th>
            <th className={th}>Full name</th>
            <th className={th}>Phone</th>
            <th className={th}>Email</th>
            <th className={th}>Score</th>
            <th className={th}>Zone</th>
            {questions.map((q) => (
              <th key={q.id} className={th} title={q.prompt}>
                {q.pillar}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const answerById = new Map(
              r.answers.map((a) => [a.questionId, a.answer]),
            );
            return (
              <tr
                key={r.id}
                className="border-t border-hairline hover:bg-white/[0.02]"
              >
                <td className={`${td} text-muted`}>{fmt(r.createdAt)}</td>
                <td className={td}>
                  <OutcomeBadge outcome={r.outcome} />
                </td>
                <td className={td}>
                  <Cell value={r.fullName} />
                </td>
                <td className={td}>
                  <Cell value={r.phone} />
                </td>
                <td className={td}>
                  <Cell value={r.email} />
                </td>
                <td className={`${td} font-semibold`}>{r.totalScore}</td>
                <td className={`${td} capitalize`}>{r.zone}</td>
                {questions.map((q) => (
                  <td key={q.id} className={td}>
                    <Cell value={answerById.get(q.id) ?? null} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; e?: string }>;
}) {
  if (!adminPassword()) return <Disabled />;

  const sp = await searchParams;
  if (!(await isAdmin())) return <LoginForm error={sp.e} />;

  const filter = normalizeFilter(sp.filter);
  const { rows, questions, counts } = await getLeadData(filter);

  const tabs: { key: OutcomeFilter; label: string; color?: string }[] = [
    { key: "all", label: "All" },
    { key: "lead", label: "Leads", color: OUTCOME_META.lead.color },
    { key: "declined", label: "Declined", color: OUTCOME_META.declined.color },
    { key: "pending", label: "Pending", color: OUTCOME_META.pending.color },
  ];

  return (
    <Shell>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">Collected results</h1>
          <p className="mt-1 text-sm text-muted">
            Everyone who finished the check. <strong className="text-ink">Leads</strong>{" "}
            asked to improve and left contact details; <strong className="text-ink">Declined</strong>{" "}
            saw their score and said no.
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-full border border-hairline px-4 py-2 text-sm text-muted transition hover:text-ink"
          >
            Log out
          </button>
        </form>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tabs.map((t) => (
          <StatCard
            key={t.key}
            label={t.label}
            value={counts[t.key]}
            color={t.color}
            active={filter === t.key}
            href={t.key === "all" ? "/admin" : `/admin?filter=${t.key}`}
          />
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted">
          Showing <span className="text-ink">{rows.length}</span>{" "}
          {filter === "all" ? "total" : filter}
          {rows.length === 1 ? " entry" : " entries"}
        </p>
        <a
          href={`/admin/export${filter === "all" ? "" : `?filter=${filter}`}`}
          className="btn-violet px-4 py-2 text-sm"
        >
          ↓ Download CSV / Excel
        </a>
      </div>

      <LeadsTable rows={rows} questions={questions} />

      <p className="mt-6 text-center text-xs text-muted">
        Private view · contains personal data · do not share the password.
      </p>
    </Shell>
  );
}
