import { NextResponse } from "next/server";
import { getRepo } from "@/lib/repo";

// File repo needs the Node runtime (fs).
export const runtime = "nodejs";

/** Improve step, "no": record the decline so the outcome is explicit. */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // Malformed ids make Postgres throw (invalid uuid) rather than return null.
  let updated;
  try {
    updated = await getRepo().markDeclined(id);
  } catch {
    updated = null;
  }
  if (!updated) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, outcome: updated.outcome });
}
