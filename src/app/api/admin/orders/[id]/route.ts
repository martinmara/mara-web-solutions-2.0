import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";
const schema = z.object({ status: z.enum(["NEW", "IN_PROGRESS", "DELIVERED", "CANCELLED"]) });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid service order status." }, { status: 400 });
    const order = await prisma.serviceOrder.update({ where: { id }, data: { status: parsed.data.status } });
    await recordAudit(admin.id, "service-order.status.updated", "ServiceOrder", id, { status: order.status });
    return NextResponse.json({ ok: true, status: order.status });
  } catch { return NextResponse.json({ error: "Unable to update service order." }, { status: 500 }); }
}
