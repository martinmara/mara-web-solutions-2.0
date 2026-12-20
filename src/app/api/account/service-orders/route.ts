import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getService } from "@/lib/content";
import { validateDiscount } from "@/lib/discounts";
import { notifyAdmin, sendAutomation } from "@/lib/email";
import { rateLimit, sameOrigin } from "@/lib/security";

const schema = z.object({ locale: z.enum(["al", "en", "it"]), slug: z.string().min(2).max(120), promoCode: z.string().trim().max(48).optional(), note: z.string().trim().max(2000).optional() });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to request this service." }, { status: 401 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Service requests are not configured." }, { status: 503 });
  try {
    if (!(await rateLimit(request, "service-order", 8, 60_000))) return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Check the service request details." }, { status: 400 });
    let service = await prisma.service.findUnique({ where: { slug_locale: { slug: parsed.data.slug, locale: parsed.data.locale } } });
    if (!service) {
      const fallback = getService(parsed.data.slug, parsed.data.locale);
      if (!fallback) return NextResponse.json({ error: "This service is unavailable." }, { status: 404 });
      service = await prisma.service.create({ data: { slug: fallback.slug, locale: parsed.data.locale, title: fallback.title, category: fallback.category, summary: fallback.description, description: fallback.description, priceFrom: fallback.priceFrom, turnaround: fallback.turnaround, published: true } });
    }
    if (!service.published || service.priceFrom === null) return NextResponse.json({ error: "This service requires a custom quote." }, { status: 400 });
    let discount: Awaited<ReturnType<typeof validateDiscount>> | null = null;
    if (parsed.data.promoCode) {
      discount = await validateDiscount({ code: parsed.data.promoCode, email: user.email, userId: user.id, serviceId: service.id, price: Number(service.priceFrom) });
      if (!discount.ok) return NextResponse.json({ error: discount.error }, { status: 400 });
    }
    const order = await prisma.$transaction(async (tx) => {
      const price = discount?.ok ? discount.finalPrice : Number(service.priceFrom);
      const created = await tx.serviceOrder.create({ data: { userId: user.id, serviceId: service.id, status: "NEW", agreedPrice: price, customerNote: parsed.data.note || null } });
      if (discount?.ok) {
        const offer = await tx.offer.findUniqueOrThrow({ where: { id: discount.offerId } });
        const code = await tx.discountCode.findUniqueOrThrow({ where: { id: discount.codeId } });
        const offerUpdated = await tx.offer.updateMany({ where: { id: offer.id, active: true, ...(offer.maxRedemptions === null ? {} : { redemptions: { lt: offer.maxRedemptions } }) }, data: { redemptions: { increment: 1 } } });
        const codeUpdated = await tx.discountCode.updateMany({ where: { id: code.id, active: true, ...(code.maxRedemptions === null ? {} : { redemptions: { lt: code.maxRedemptions } }) }, data: { redemptions: { increment: 1 } } });
        if (!offerUpdated.count || !codeUpdated.count) throw new Error("DISCOUNT_LIMIT");
        await tx.discountRedemption.create({ data: { offerId: offer.id, codeId: code.id, userId: user.id, email: user.email, discountAmount: discount.discountAmount, serviceOrderId: created.id } });
      }
      return created;
    });
    await recordAudit(user.id, "service-order.created", "ServiceOrder", order.id, { service: service.slug, discounted: Boolean(discount?.ok) });
    await Promise.all([
      notifyAdmin("New service request: " + service.title, "Customer: " + user.name + " (" + user.email + ")\nService: " + service.title + "\nPrice: EUR " + Number(order.agreedPrice) + "\nOrder: " + order.id),
      sendAutomation("service_order.created", { orderId: order.id, service: service.title, userId: user.id, email: user.email, price: Number(order.agreedPrice) })
    ]);
    return NextResponse.json({ ok: true, orderId: order.id, price: Number(order.agreedPrice), message: "Your request has been saved. The team will confirm scope and availability." }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "DISCOUNT_LIMIT") return NextResponse.json({ error: "This code has just reached its redemption limit. Please try another code." }, { status: 409 });
    if (error instanceof Error && error.message.includes("Unique constraint")) return NextResponse.json({ error: "This campaign has already been redeemed for your account." }, { status: 409 });
    return NextResponse.json({ error: "Unable to save this service request right now." }, { status: 500 });
  }
}
