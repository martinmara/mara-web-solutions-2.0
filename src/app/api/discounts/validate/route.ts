import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { validateDiscount } from "@/lib/discounts";
import { rateLimit, sameOrigin } from "@/lib/security";

const schema = z.object({ code: z.string().trim().min(2).max(48), email: z.email().max(190).optional(), locale: z.enum(["al", "en", "it"]), slug: z.string().min(2).max(120) });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Discount validation is not configured." }, { status: 503 });
  try {
    if (!(await rateLimit(request, "discount-validation", 12, 60_000))) return NextResponse.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid code and service." }, { status: 400 });
    const user = await getCurrentUser();
    const service = await prisma.service.findUnique({ where: { slug_locale: { slug: parsed.data.slug, locale: parsed.data.locale } }, select: { id: true, priceFrom: true, published: true } });
    if (!service?.published || service.priceFrom === null) return NextResponse.json({ error: "This service cannot use an online discount code." }, { status: 400 });
    const email = user?.email || parsed.data.email?.toLowerCase();
    if (!email) return NextResponse.json({ error: "Enter an email address to check eligibility." }, { status: 400 });
    const result = await validateDiscount({ code: parsed.data.code, email, userId: user?.id, serviceId: service.id, price: Number(service.priceFrom) });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, discount: result.discountAmount, price: result.finalPrice });
  } catch { return NextResponse.json({ error: "Unable to validate this code right now." }, { status: 500 }); }
}
