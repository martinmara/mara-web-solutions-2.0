import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({
  status: z.enum(["NEW", "CONTACTED", "IN_DISCUSSION", "WON", "LOST"]),
  priority: z.number().int().min(0).max(2),
  followUpAt: z.string().max(40).optional(),
  internalNotes: z.string().max(5000).optional()
});
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid lead update." }, { status: 400 });
    const before = await prisma.lead.findUnique({ where: { id }, select: { status: true, priority: true } });
    if (!before) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    const followUpAt = parsed.data.followUpAt ? new Date(parsed.data.followUpAt) : null;
    if (followUpAt && Number.isNaN(followUpAt.getTime())) return NextResponse.json({ error: "Invalid follow-up date." }, { status: 400 });
    const updated = await prisma.lead.update({ where: { id }, data: { status: parsed.data.status, priority: parsed.data.priority, followUpAt, internalNotes: parsed.data.internalNotes || null } });
    await recordAudit(admin.id, "lead.updated", "Lead", id, { from: before.status, to: updated.status, priority: updated.priority } as Prisma.InputJsonObject);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to update this lead." }, { status: 500 }); }
}
