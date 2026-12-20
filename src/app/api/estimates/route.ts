import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notifyAdmin, sendAutomation } from "@/lib/email";
import { rateLimit, sameOrigin } from "@/lib/security";

const estimateSchema = z.object({
  name: z.string().trim().min(2).max(120), email: z.email().max(190).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().or(z.literal("")), company: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional().or(z.literal("")), websiteType: z.enum(["business", "store", "app"]),
  pages: z.number().int().min(1).max(80), complexity: z.enum(["simple", "tailored", "advanced"]),
  ecommerce: z.boolean(), booking: z.boolean(), integrations: z.boolean(), seo: z.boolean(), maintenance: z.boolean(),
  timeline: z.enum(["flexible", "standard", "urgent"]), budget: z.string().max(80).optional(), consent: z.literal(true),
  locale: z.enum(["al", "sq", "en", "it"]).default("en")
});
function calculateEstimate(input: z.infer<typeof estimateSchema>) {
  const base = input.websiteType === "app" ? 1600 : input.websiteType === "store" ? 1100 : 700;
  const complexity = input.complexity === "advanced" ? 1400 : input.complexity === "tailored" ? 550 : 0;
  const extras = Math.max(0, input.pages - 5) * 55 + Number(input.ecommerce) * 600 + Number(input.booking) * 350 + Number(input.integrations) * 280 + Number(input.seo) * 300 + Number(input.maintenance) * 240;
  const rush = input.timeline === "urgent" ? 1.2 : 1;
  const min = Math.round((base + complexity + extras) * rush * 0.85 / 50) * 50;
  return { min, max: Math.ceil(min * 1.35 / 50) * 50 };
}
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Estimate storage is not configured yet. Please contact us by email." }, { status: 503 });
  try {
    const parsed = estimateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check your project details and contact information." }, { status: 400 });
    if (!(await rateLimit(request, "estimate", 3, 15 * 60 * 1000))) return NextResponse.json({ error: "Too many estimate requests. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": "900" } });
    const input = parsed.data;
    const range = calculateEstimate(input);
    const currentUser = await getCurrentUser();
    const lead = await prisma.$transaction(async (tx) => {
      const createdLead = await tx.lead.create({ data: {
        userId: currentUser?.id || null, name: input.name, email: input.email, phone: input.phone || null, company: input.company || null,
        locale: input.locale, type: "CUSTOM_PROJECT", service: input.websiteType, budget: input.budget || null, timeline: input.timeline,
        description: input.description || null, source: "project-estimator", consent: true
      }, select: { id: true, name: true, email: true, service: true, source: true } });
      await tx.projectEstimate.create({ data: {
        leadId: createdLead.id, userId: currentUser?.id || null, websiteType: input.websiteType, pageCount: input.pages, complexity: input.complexity,
        features: { ecommerce: input.ecommerce, booking: input.booking, integrations: input.integrations, seo: input.seo, maintenance: input.maintenance } as Prisma.InputJsonValue,
        timeline: input.timeline, budget: input.budget || null, estimatedMin: range.min, estimatedMax: range.max
      } });
      return createdLead;
    });
    const summary = "New project estimate\n\nName: " + lead.name + "\nEmail: " + lead.email + "\nType: " + lead.service + "\nIndicative range: EUR " + range.min + "–" + range.max;
    await Promise.allSettled([notifyAdmin("New project estimate", summary), sendAutomation("estimate.created", { ...lead, ...range })]);
    return NextResponse.json({ ok: true, min: range.min, max: range.max }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to save your estimate right now." }, { status: 500 }); }
}
