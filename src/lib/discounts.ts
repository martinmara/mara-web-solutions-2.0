import { prisma } from "@/lib/prisma";

export async function validateDiscount(input: { code: string; email: string; userId?: string | null; serviceId: string; price: number }) {
  const code = await prisma.discountCode.findUnique({ where: { code: input.code.trim().toUpperCase() }, include: { offer: { include: { services: { select: { serviceId: true } } } } } });
  if (!code || !code.active) return { ok: false as const, error: "That discount code is unavailable." };
  const offer = code.offer;
  const now = new Date();
  if (!offer.active || offer.startsAt > now || offer.endsAt < now) return { ok: false as const, error: "That discount campaign is not active." };
  if (offer.maxRedemptions !== null && offer.redemptions >= offer.maxRedemptions) return { ok: false as const, error: "This campaign has reached its redemption limit." };
  if (code.maxRedemptions !== null && code.redemptions >= code.maxRedemptions) return { ok: false as const, error: "This code has reached its redemption limit." };
  if (offer.services.length && !offer.services.some((link) => link.serviceId === input.serviceId)) return { ok: false as const, error: "This code does not apply to the selected service." };
  if (offer.serviceSlug && offer.serviceSlug !== (await prisma.service.findUnique({ where: { id: input.serviceId }, select: { slug: true } }))?.slug) return { ok: false as const, error: "This code does not apply to the selected service." };
  if (offer.firstTimeOnly) {
    const [redemption, order] = await Promise.all([
      prisma.discountRedemption.findFirst({ where: { OR: [{ email: input.email }, ...(input.userId ? [{ userId: input.userId }] : [])] }, select: { id: true } }),
      input.userId ? prisma.serviceOrder.findFirst({ where: { userId: input.userId }, select: { id: true } }) : Promise.resolve(null)
    ]);
    if (redemption || order) return { ok: false as const, error: "This code is only available to first-time customers." };
  }
  const price = Math.max(0, input.price);
  const discount = offer.discountType === "PERCENT" ? price * Number(offer.discountValue) / 100 : Number(offer.discountValue);
  const discountAmount = Math.min(price, Math.max(0, discount));
  return { ok: true as const, offerId: offer.id, codeId: code.id, discountAmount: Math.round(discountAmount * 100) / 100, finalPrice: Math.max(0, Math.round((price - discountAmount) * 100) / 100) };
}
