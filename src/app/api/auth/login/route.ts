import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";

const schema = z.object({ email: z.email().max(190).transform((value) => value.toLowerCase()), password: z.string().min(1).max(200) });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Account storage is not configured." }, { status: 503 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    if (!(await rateLimit(request, "login", 8, 15 * 60 * 1000))) return NextResponse.json({ error: "Too many sign-in attempts. Please wait and try again." }, { status: 429 });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, include: { roles: { include: { role: true } } } });
    if (!user || !user.active || !await verifyPassword(parsed.data.password, user.passwordHash)) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (!user.emailVerifiedAt) return NextResponse.json({ error: "Verify your email before signing in. You can request another verification message." }, { status: 403 });
    await createSession(user.id);
    return NextResponse.json({ ok: true, isAdmin: user.roles.some((link) => link.role.name === "ADMIN") });
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
