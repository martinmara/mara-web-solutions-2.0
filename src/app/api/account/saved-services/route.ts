import { NextResponse } from "next/server";
import { z } from "zod";
import { getService } from "@/lib/content";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const schema = z.object({ slug: z.string().min(2).max(120), locale: z.enum(["al", "en", "it"]) });
async function input(request: Request) {
  if (!sameOrigin(request)) return { error: NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 }) };
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in to save services." }, { status: 401 }) };
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return { error: NextResponse.json({ error: "Invalid service." }, { status: 400 }) };
  return { user, data: parsed.data };
}
async function serviceId(slug: string, locale: string) {
  let service = await prisma.service.findUnique({ where: { slug_locale: { slug, locale } }, select: { id: true, published: true } });
  if (!service) {
    const fallback = getService(slug, locale);
    if (!fallback) return null;
    service = await prisma.service.create({ data: { slug, locale, title: fallback.title, category: fallback.category, summary: fallback.description, description: fallback.description, priceFrom: fallback.priceFrom, turnaround: fallback.turnaround, published: true }, select: { id: true, published: true } });
  }
  return service.published ? service.id : null;
}

export async function POST(request: Request) {
  try {
    const result = await input(request);
    if ("error" in result) return result.error;
    const id = await serviceId(result.data.slug, result.data.locale);
    if (!id) return NextResponse.json({ error: "This service is not available." }, { status: 404 });
    await prisma.savedService.upsert({ where: { userId_serviceId: { userId: result.user.id, serviceId: id } }, create: { userId: result.user.id, serviceId: id }, update: {} });
    return NextResponse.json({ ok: true, message: "Service saved to your account." });
  } catch { return NextResponse.json({ error: "Unable to save this service right now." }, { status: 500 }); }
}
export async function DELETE(request: Request) {
  try {
    const result = await input(request);
    if ("error" in result) return result.error;
    const id = await serviceId(result.data.slug, result.data.locale);
    if (id) await prisma.savedService.deleteMany({ where: { userId: result.user.id, serviceId: id } });
    return NextResponse.json({ ok: true, message: "Service removed from your saved list." });
  } catch { return NextResponse.json({ error: "Unable to update saved services right now." }, { status: 500 }); }
}
