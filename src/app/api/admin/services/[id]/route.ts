import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({ title: z.string().trim().min(2).max(180), category: z.string().trim().min(2).max(80), summary: z.string().trim().min(2).max(1000), description: z.string().trim().min(2).max(12000), priceFrom: z.number().min(0).nullable(), turnaround: z.string().max(120).optional().or(z.literal("")), published: z.boolean() });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Check all editable service fields." }, { status: 400 });
    const service = await prisma.service.update({ where: { id }, data: { ...parsed.data, turnaround: parsed.data.turnaround || null } });
    await recordAudit(admin.id, "service.updated", "Service", service.id);
    return NextResponse.json({ ok: true, service: { ...service, priceFrom: service.priceFrom === null ? null : Number(service.priceFrom) } });
  } catch { return NextResponse.json({ error: "Unable to update this service." }, { status: 500 }); }
}
