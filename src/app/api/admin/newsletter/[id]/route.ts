import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({ subscribed: z.boolean() });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid subscriber update." }, { status: 400 });
    const subscriber = await prisma.newsletterSubscriber.update({ where: { id }, data: parsed.data.subscribed ? { unsubscribedAt: null } : { unsubscribedAt: new Date() }, select: { id: true, email: true, confirmedAt: true, unsubscribedAt: true } });
    await recordAudit(admin.id, "newsletter.updated", "NewsletterSubscriber", id, { subscribed: parsed.data.subscribed });
    return NextResponse.json({ ok: true, subscriber });
  } catch { return NextResponse.json({ error: "Unable to update subscriber." }, { status: 500 }); }
}
