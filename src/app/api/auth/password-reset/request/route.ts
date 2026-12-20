import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { newToken } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";
import { sendEmail } from "@/lib/email";

const schema = z.object({ email: z.email().max(190).transform((value) => value.toLowerCase()), locale: z.enum(["al", "en", "it"]).default("en") });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return NextResponse.json({ error: "Password reset email is not configured yet." }, { status: 503 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!(await rateLimit(request, "password-reset", 4, 60 * 60 * 1000))) return NextResponse.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, email: true, emailVerifiedAt: true, active: true } });
    if (user && user.emailVerifiedAt && user.active) {
      await prisma.userAuthToken.updateMany({ where: { userId: user.id, purpose: "PASSWORD_RESET", usedAt: null }, data: { usedAt: new Date() } });
      const token = newToken();
      await prisma.userAuthToken.create({ data: { tokenHash: token.tokenHash, userId: user.id, purpose: "PASSWORD_RESET", expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
      const base = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
      const link = base + "/" + parsed.data.locale + "/reset-password?token=" + encodeURIComponent(token.token);
      const delivery = await sendEmail({ to: user.email, subject: "Reset your Mara Web Solutions password", text: "Reset your password using this link: " + link, html: '<p>Use this link to reset your password. It expires in one hour:</p><p><a href="' + link + '">Reset password</a></p>' });
      if (!delivery.sent) return NextResponse.json({ error: "We could not deliver the password reset email. Please try again later." }, { status: 503 });
    }
    return NextResponse.json({ ok: true, message: "If the account is eligible, password reset instructions have been sent." });
  } catch { return NextResponse.json({ error: "Unable to process the request right now." }, { status: 500 }); }
}
