import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { hashToken, newToken } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";
import { sendEmail } from "@/lib/email";

const schema = z.object({ email: z.email().max(190).transform((value) => value.toLowerCase()), locale: z.enum(["al", "en", "it"]), consent: z.literal(true) });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Newsletter storage is not configured." }, { status: 503 });
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return NextResponse.json({ error: "Email confirmation is not configured yet." }, { status: 503 });
  try {
    if (!(await rateLimit(request, "newsletter", 5, 60 * 60_000))) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and confirm your consent." }, { status: 400 });
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: parsed.data.email } });
    if (existing?.confirmedAt && !existing.unsubscribedAt) return NextResponse.json({ ok: true, message: "This address is already subscribed." });
    const confirm = newToken();
    const unsubscribe = newToken();
    const subscriber = existing
      ? await prisma.newsletterSubscriber.update({ where: { id: existing.id }, data: { locale: parsed.data.locale, consent: true, consentAt: new Date(), confirmationTokenHash: confirm.tokenHash, unsubscribeTokenHash: unsubscribe.tokenHash, confirmedAt: null, unsubscribedAt: null } })
      : await prisma.newsletterSubscriber.create({ data: { email: parsed.data.email, locale: parsed.data.locale, consent: true, consentAt: new Date(), confirmationTokenHash: confirm.tokenHash, unsubscribeTokenHash: unsubscribe.tokenHash } });
    const base = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
    const confirmUrl = base + "/api/newsletter/confirm?token=" + encodeURIComponent(confirm.token);
    const unsubscribeUrl = base + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(unsubscribe.token);
    const result = await sendEmail({
      to: subscriber.email,
      subject: "Confirm your Mara Web Solutions newsletter",
      text: "Confirm your newsletter subscription: " + confirmUrl + "\nYou can unsubscribe at any time: " + unsubscribeUrl,
      html: '<p>Confirm your newsletter subscription:</p><p><a href="' + confirmUrl + '">Confirm subscription</a></p><p>You can unsubscribe at any time using <a href="' + unsubscribeUrl + '">this link</a>.</p>'
    });
    if (!result.sent) return NextResponse.json({ error: "We could not deliver the confirmation email. Please try again later." }, { status: 503 });
    return NextResponse.json({ ok: true, message: "Check your inbox to confirm your subscription." }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to process your subscription right now." }, { status: 500 }); }
}
