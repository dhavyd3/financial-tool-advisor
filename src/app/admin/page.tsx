import type { Metadata } from "next";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";

import { Wordmark } from "@/components/Wordmark";
import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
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
    <main>
      <ContainerWrapper sx={{ py: { xs: 3, md: 4 } }}>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", mb: 4 }}
        >
          <Link component={NextLink} href="/" sx={{ display: "inline-flex" }}>
            <Wordmark size="sm" />
          </Link>
          <Typography
            variant="caption"
            sx={{ textTransform: "uppercase", letterSpacing: 2, color: "text.secondary" }}
          >
            Leads dashboard
          </Typography>
        </Stack>
        {children}
      </ContainerWrapper>
    </main>
  );
}

function Disabled() {
  return (
    <Shell>
      <GraphicsCard sx={{ maxWidth: 520, mx: "auto", p: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" component="h1">
          Dashboard disabled
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1.5 }}>
          Set a <code>WC_ADMIN_PASSWORD</code> environment variable to enable
          the private leads dashboard, then reload. Until then it stays closed
          so no personal data can be exposed by accident.
        </Typography>
      </GraphicsCard>
    </Shell>
  );
}

function LoginForm({ error }: { error?: string }) {
  return (
    <Shell>
      <GraphicsCard sx={{ maxWidth: 400, mx: "auto", p: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" component="h1">
          Client access
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
          Enter the dashboard password to view collected results.
        </Typography>
        <Stack component="form" action={login} sx={{ gap: 1.5, mt: 3 }}>
          <OutlinedInput
            type="password"
            name="password"
            autoFocus
            required
            placeholder="Password"
            aria-label="Dashboard password"
            fullWidth
          />
          {error === "bad" && (
            <Typography variant="body2" sx={{ color: "error.main" }}>
              Wrong password. Try again.
            </Typography>
          )}
          <Button type="submit" variant="contained" color="primary" fullWidth>
            View leads
          </Button>
        </Stack>
      </GraphicsCard>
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
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid",
        borderColor: active ? "primary.main" : "divider",
        bgcolor: active ? "grey.100" : "background.paper",
      }}
    >
      <CardActionArea component={NextLink} href={href} sx={{ p: 2 }}>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          {color && (
            <Box
              component="span"
              sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: color }}
            />
          )}
          <Typography
            variant="caption"
            sx={{ textTransform: "uppercase", letterSpacing: 1, color: "text.secondary" }}
          >
            {label}
          </Typography>
        </Stack>
        <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>
          {value}
        </Typography>
      </CardActionArea>
    </Card>
  );
}

function OutcomeBadge({ outcome }: { outcome: LeadRow["outcome"] }) {
  const meta = OUTCOME_META[outcome];
  return (
    <Box
      component="span"
      title={meta.blurb}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        whiteSpace: "nowrap",
        borderRadius: 100,
        border: `1px solid ${meta.color}55`,
        px: 1.25,
        py: 0.25,
        fontSize: 12,
        fontWeight: 500,
        color: meta.color,
        backgroundColor: `${meta.color}1f`,
      }}
    >
      <Box
        component="span"
        sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: meta.color }}
      />
      {meta.label}
    </Box>
  );
}

function Cell({ value }: { value: string | null }) {
  return value ? (
    <Box component="span" sx={{ color: "text.primary" }}>{value}</Box>
  ) : (
    <Box component="span" sx={{ color: "text.secondary" }}>—</Box>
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
      <GraphicsCard sx={{ p: 6, textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          No entries in this view yet.
        </Typography>
      </GraphicsCard>
    );
  }

  const headSx = {
    whiteSpace: "nowrap",
    typography: "caption",
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "text.secondary",
    borderColor: "divider",
    bgcolor: "grey.100",
  } as const;
  const cellSx = {
    whiteSpace: "nowrap",
    typography: "body2",
    verticalAlign: "top",
    borderColor: "divider",
  } as const;

  return (
    <TableContainer
      sx={{ borderRadius: 4, border: "1px solid", borderColor: "divider" }}
    >
      <Table size="small" sx={{ minWidth: 900 }}>
        <TableHead>
          <TableRow>
            <TableCell sx={headSx}>Date</TableCell>
            <TableCell sx={headSx}>Outcome</TableCell>
            <TableCell sx={headSx}>Full name</TableCell>
            <TableCell sx={headSx}>Phone</TableCell>
            <TableCell sx={headSx}>Email</TableCell>
            <TableCell sx={headSx}>Score</TableCell>
            <TableCell sx={headSx}>Zone</TableCell>
            {questions.map((q) => (
              <TableCell key={q.id} sx={headSx} title={q.prompt}>
                {q.pillar}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r) => {
            const answerById = new Map(
              r.answers.map((a) => [a.questionId, a.answer]),
            );
            return (
              <TableRow key={r.id} hover>
                <TableCell sx={{ ...cellSx, color: "text.secondary" }}>
                  {fmt(r.createdAt)}
                </TableCell>
                <TableCell sx={cellSx}>
                  <OutcomeBadge outcome={r.outcome} />
                </TableCell>
                <TableCell sx={cellSx}>
                  <Cell value={r.fullName} />
                </TableCell>
                <TableCell sx={cellSx}>
                  <Cell value={r.phone} />
                </TableCell>
                <TableCell sx={cellSx}>
                  <Cell value={r.email} />
                </TableCell>
                <TableCell sx={{ ...cellSx, fontWeight: 600 }}>{r.totalScore}</TableCell>
                <TableCell sx={{ ...cellSx, textTransform: "capitalize" }}>{r.zone}</TableCell>
                {questions.map((q) => (
                  <TableCell key={q.id} sx={cellSx}>
                    <Cell value={answerById.get(q.id) ?? null} />
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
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
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 2, mb: 4 }}
      >
        <Box>
          <Typography variant="h3" component="h1">
            Collected results
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            Everyone who finished the check. <strong>Leads</strong> asked to
            improve and left contact details; <strong>Declined</strong> saw
            their score and said no.
          </Typography>
        </Box>
        <form action={logout}>
          <Button
            type="submit"
            variant="outlined"
            color="secondary"
            size="small"
            sx={{ color: "text.secondary", borderColor: "divider" }}
          >
            Log out
          </Button>
        </form>
      </Stack>

      <Grid container spacing={1.5} sx={{ mb: 4 }}>
        {tabs.map((t) => (
          <Grid key={t.key} size={{ xs: 6, sm: 3 }}>
            <StatCard
              label={t.label}
              value={counts[t.key]}
              color={t.color}
              active={filter === t.key}
              href={t.key === "all" ? "/admin" : `/admin?filter=${t.key}`}
            />
          </Grid>
        ))}
      </Grid>

      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Showing <strong>{rows.length}</strong>{" "}
          {filter === "all" ? "total" : filter}
          {rows.length === 1 ? " entry" : " entries"}
        </Typography>
        <Button
          component="a"
          href={`/admin/export${filter === "all" ? "" : `?filter=${filter}`}`}
          variant="contained"
          color="primary"
          size="small"
        >
          ↓ Download CSV / Excel
        </Button>
      </Stack>

      <LeadsTable rows={rows} questions={questions} />

      <Typography
        variant="caption"
        sx={{ display: "block", textAlign: "center", color: "text.secondary", mt: 3 }}
      >
        Private view · contains personal data · do not share the password.
      </Typography>
    </Shell>
  );
}
