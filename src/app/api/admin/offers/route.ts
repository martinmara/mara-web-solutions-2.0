import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/), title: z.string().trim().min(2).max(180), description: z.string().trim().min(2).max(4000),
  discountType: z.enum(["PERCENT", "FIXED"]), discountValue: z.coerce.number().positive().max(100000), code: z.string().trim().min(2).max(48).regex(/^[A-Za-z0-9-]+$/),
  maxRedemptions: z.coerce.number().int().positive().nullable(), startsAt: z.coerce.date(), endsAt: z.coerce.date(),
  firstTimeOnly: z.boolean(), popupEnabled: z.boolean(), active: z.boolean()
}).refine((value) => value.endsAt > value.startsAt, { message: "End date must be after start date." }).refine((value) => value.discountType !== "PERCENT" || value.discountValue <= 100, { message: "Percentage discounts cannot exceed 100." });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Check the campaign dates, discount and code." }, { status: 400 });
    const data = parsed.data;
    const offer = await prisma.$transaction(async (tx) => {
      const created = await tx.offer.create({ data: { slug: data.slug, title: data.title, description: data.description, discountType: data.discountType, discountValue: data.discountValue, startsAt: data.startsAt, endsAt: data.endsAt, maxRedemptions: data.maxRedemptions, firstTimeOnly: data.firstTimeOnly, popupEnabled: data.popupEnabled, active: data.active } });
      await tx.discountCode.create({ data: { offerId: created.id, code: data.code.toUpperCase(), maxRedemptions: data.maxRedemptions, active: true } });
      return tx.offer.findUniqueOrThrow({ where: { id: created.id }, include: { codes: true } });
    });
    await recordAudit(admin.id, "offer.created", "Offer", offer.id);
    return NextResponse.json({ ok: true, offer: { ...offer, discountValue: Number(offer.discountValue) } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Unique constraint")) return NextResponse.json({ error: "That campaign slug or code already exists." }, { status: 409 });
    return NextResponse.json({ error: "Unable to create this campaign." }, { status: 500 });
  }
}
