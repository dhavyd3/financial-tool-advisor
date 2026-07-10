import { isAdmin } from "@/lib/admin/auth";
import { leadsToCsv, normalizeFilter } from "@/lib/admin/leads";
import { getLeadData } from "@/lib/admin/query";

// Reads the repository (fs on the file store) => Node runtime. Never cached:
// the client must always get the latest leads.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// UTF-8 byte-order mark. Prepended so Excel opens the CSV as UTF-8 and renders
// accented names (common in Uganda) correctly instead of mojibake.
const BOM = "﻿";

/**
 * Download the leads as a CSV a non-technical client opens directly in Excel or
 * Google Sheets. Gated by the same admin session as the dashboard.
 */
export async function GET(req: Request): Promise<Response> {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }

  const filter = normalizeFilter(new URL(req.url).searchParams.get("filter"));
  const data = await getLeadData(filter);
  const csv = BOM + leadsToCsv(data);

  const stamp = new Date().toISOString().slice(0, 10);
  const suffix = filter === "all" ? "" : `-${filter}`;
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wealthconnect-leads${suffix}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
