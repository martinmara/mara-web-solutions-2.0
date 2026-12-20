import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, hashToken } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";

const schema = z.object({ token: z.string().min(20).max(200), password: z.string().min(12).max(200) });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Use a valid reset link and a password with at least 12 characters." }, { status: 400 });
    if (!(await rateLimit(request, "password-reset-complete", 6, 15 * 60 * 1000))) return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
    const token = await prisma.userAuthToken.findUnique({ where: { tokenHash: hashToken(parsed.data.token) } });
    if (!token || token.purpose !== "PASSWORD_RESET" || token.usedAt || token.expiresAt <= new Date()) return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
    await prisma.$transaction([
      prisma.user.update({ where: { id: token.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
      prisma.userAuthToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
      prisma.userSession.deleteMany({ where: { userId: token.userId } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to reset the password right now." }, { status: 500 }); }
}
