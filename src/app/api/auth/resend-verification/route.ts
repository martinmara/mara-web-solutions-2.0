import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { newToken } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";
import { sendEmail } from "@/lib/email";

const schema = z.object({ email: z.email().max(190).transform((value) => value.toLowerCase()), locale: z.enum(["al", "en", "it"]).default("en") });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return NextResponse.json({ error: "Email verification is not configured yet." }, { status: 503 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!(await rateLimit(request, "verify-email", 4, 60 * 60 * 1000))) return NextResponse.json({ error: "Too many attempts. Please wait before trying again." }, { status: 429 });
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, email: true, emailVerifiedAt: true } });
    if (user && !user.emailVerifiedAt) {
      await prisma.userAuthToken.updateMany({ where: { userId: user.id, purpose: "EMAIL_VERIFICATION", usedAt: null }, data: { usedAt: new Date() } });
      const token = newToken();
      await prisma.userAuthToken.create({ data: { tokenHash: token.tokenHash, userId: user.id, purpose: "EMAIL_VERIFICATION", expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
      const base = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
      const link = base + "/api/auth/verify?token=" + encodeURIComponent(token.token) + "&locale=" + parsed.data.locale;
      await sendEmail({ to: user.email, subject: "Verify your Mara Web Solutions account", text: "Confirm your email address using this link: " + link, html: '<p>Confirm your Mara Web Solutions account:</p><p><a href="' + link + '">Verify email address</a></p>' });
    }
    return NextResponse.json({ ok: true, message: "If the account needs verification, a message has been sent." });
  } catch { return NextResponse.json({ error: "Unable to process the request right now." }, { status: 500 }); }
}
