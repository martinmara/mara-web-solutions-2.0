import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({ active: z.boolean() });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid campaign update." }, { status: 400 });
    const offer = await prisma.offer.update({ where: { id }, data: { active: parsed.data.active }, include: { codes: true } });
    await recordAudit(admin.id, "offer.updated", "Offer", id, { active: parsed.data.active });
    return NextResponse.json({ ok: true, offer: { ...offer, discountValue: Number(offer.discountValue) } });
  } catch { return NextResponse.json({ error: "Unable to update this campaign." }, { status: 500 }); }
}
