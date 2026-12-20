import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, newToken } from "@/lib/auth";
import { rateLimit, sameOrigin } from "@/lib/security";
import { sendEmail } from "@/lib/email";

const schema = z.object({ name: z.string().trim().min(2).max(120), email: z.email().max(190).transform((value) => value.toLowerCase()), password: z.string().min(12).max(200), locale: z.enum(["al", "en", "it"]).default("en") });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Account storage is not configured." }, { status: 503 });
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return NextResponse.json({ error: "Email verification is not configured yet. Account registration is temporarily unavailable." }, { status: 503 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid name and email, and use a password with at least 12 characters." }, { status: 400 });
    if (!(await rateLimit(request, "register", 4, 60 * 60 * 1000))) return NextResponse.json({ error: "Too many attempts. Please wait before trying again." }, { status: 429 });
    const input = parsed.data;
    if (await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } })) return NextResponse.json({ error: "An account with this email already exists. Try signing in or resetting the password." }, { status: 409 });
    const customerRole = await prisma.role.upsert({ where: { name: "CUSTOMER" }, create: { name: "CUSTOMER" }, update: {} });
    const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    const roles = [customerRole];
    if (adminEmails.includes(input.email)) roles.push(await prisma.role.upsert({ where: { name: "ADMIN" }, create: { name: "ADMIN" }, update: {} }));
    const user = await prisma.user.create({ data: {
      name: input.name, email: input.email, passwordHash: await hashPassword(input.password),
      roles: { create: roles.map((role) => ({ role: { connect: { id: role.id } } })) }
    }, select: { id: true, email: true, name: true } });
    const token = newToken();
    await prisma.userAuthToken.create({ data: { tokenHash: token.tokenHash, userId: user.id, purpose: "EMAIL_VERIFICATION", expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
    const link = origin + "/api/auth/verify?token=" + encodeURIComponent(token.token) + "&locale=" + input.locale;
    const mail = await sendEmail({ to: user.email, subject: "Verify your Mara Web Solutions account", text: "Confirm your email address using this link: " + link, html: '<p>Confirm your Mara Web Solutions account:</p><p><a href="' + link + '">Verify email address</a></p><p>This link expires in 24 hours.</p>' });
    if (!mail.sent) return NextResponse.json({ error: "Your account was created, but the verification message could not be delivered. Please try again later." }, { status: 503 });
    return NextResponse.json({ ok: true, message: "Check your email to verify your account." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create your account right now." }, { status: 500 });
  }
}
