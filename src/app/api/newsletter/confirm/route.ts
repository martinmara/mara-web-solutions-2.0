import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken, newToken } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const subscriber = await prisma.newsletterSubscriber.findUnique({ where: { confirmationTokenHash: hashToken(token) } });
  if (!subscriber || !subscriber.consent || subscriber.unsubscribedAt) return NextResponse.redirect(new URL("/" + (subscriber?.locale || "en") + "?newsletter=invalid", request.url));
  const unsubscribe = newToken();
  await prisma.newsletterSubscriber.update({ where: { id: subscriber.id }, data: { confirmedAt: subscriber.confirmedAt || new Date(), confirmationTokenHash: null, unsubscribeTokenHash: unsubscribe.tokenHash } });
  const base = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const unsubscribeUrl = base + "/api/newsletter/unsubscribe?token=" + encodeURIComponent(unsubscribe.token);
  await sendEmail({ to: subscriber.email, subject: "You are subscribed to Mara Web Solutions", text: "Your subscription is confirmed. You can unsubscribe here: " + unsubscribeUrl, html: '<p>Your newsletter subscription is confirmed.</p><p>You can unsubscribe at any time using <a href="' + unsubscribeUrl + '">this link</a>.</p>' });
  return NextResponse.redirect(new URL("/" + subscriber.locale + "?newsletter=confirmed", request.url));
}
