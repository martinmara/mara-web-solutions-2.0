import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("token") || "";
  const subscriber = await prisma.newsletterSubscriber.findUnique({ where: { unsubscribeTokenHash: hashToken(raw) } });
  if (!subscriber || !subscriber.confirmedAt || subscriber.unsubscribedAt) return NextResponse.redirect(new URL("/" + (subscriber?.locale || "en") + "?newsletter=invalid", request.url));
  await prisma.newsletterSubscriber.update({ where: { id: subscriber.id }, data: { unsubscribedAt: new Date(), unsubscribeTokenHash: null, confirmationTokenHash: null } });
  return NextResponse.redirect(new URL("/" + subscriber.locale + "?newsletter=unsubscribed", request.url));
}
