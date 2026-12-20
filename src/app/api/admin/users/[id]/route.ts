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
    if (id === admin.id) return NextResponse.json({ error: "Use a separate administrator account to change this account's access." }, { status: 400 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid account update." }, { status: 400 });
    const user = await prisma.user.update({ where: { id }, data: { active: parsed.data.active }, select: { id: true, active: true } });
    if (!parsed.data.active) await prisma.userSession.deleteMany({ where: { userId: id } });
    await recordAudit(admin.id, "user.access.updated", "User", id, { active: user.active });
    return NextResponse.json({ ok: true, user });
  } catch { return NextResponse.json({ error: "Unable to update this account." }, { status: 500 }); }
}
