import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("token") || "";
  const requestedLocale = request.nextUrl.searchParams.get("locale") || "en";
  const locale = requestedLocale === "al" || requestedLocale === "it" ? requestedLocale : "en";
  const tokenHash = hashToken(raw);
  const token = await prisma.userAuthToken.findUnique({ where: { tokenHash }, include: { user: { select: { id: true, emailVerifiedAt: true } } } });
  if (!token || token.purpose !== "EMAIL_VERIFICATION" || token.usedAt || token.expiresAt <= new Date()) return NextResponse.redirect(new URL("/" + locale + "/login?verification=invalid", request.url));
  await prisma.$transaction([
    prisma.user.update({ where: { id: token.userId }, data: { emailVerifiedAt: token.user.emailVerifiedAt || new Date() } }),
    prisma.userAuthToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
  ]);
  return NextResponse.redirect(new URL("/" + locale + "/login?verification=success", request.url));
}
