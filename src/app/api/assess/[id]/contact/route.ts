import { NextResponse } from "next/server";
import { z } from "zod";
import { getRepo } from "@/lib/repo";

// File repo needs the Node runtime (fs).
export const runtime = "nodejs";

const bodySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(24),
  email: z.string().trim().email().max(160),
});

/**
 * Improve step, "yes": attach contact details to an assessment and mark it a
 * lead. The contact-consent timestamp is set HERE — client timestamps are
 * never trusted (Uganda DPA 2019 requires a reliable consent record).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing or invalid fields (name, phone and email required)." },
      { status: 400 },
    );
  }

  // Malformed ids make Postgres throw (invalid uuid) rather than return null.
  let updated;
  try {
    updated = await getRepo().attachContact(id, {
      ...parsed.data,
      contactConsentAt: new Date().toISOString(),
    });
  } catch {
    updated = null;
  }
  if (!updated) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, outcome: updated.outcome });
}
