import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({ emailNotifications: z.boolean() });
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid preference." }, { status: 400 });
    await prisma.user.update({ where: { id: user.id }, data: { notificationsEnabled: parsed.data.emailNotifications } });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to save your preference." }, { status: 500 }); }
}
