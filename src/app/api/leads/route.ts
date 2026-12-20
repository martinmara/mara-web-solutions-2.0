import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { notifyAdmin, sendAutomation } from "@/lib/email";
import { rateLimit, sameOrigin } from "@/lib/security";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(190).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  service: z.string().trim().max(160).optional().or(z.literal("")),
  budget: z.string().trim().max(80).optional().or(z.literal("")),
  timeline: z.string().trim().max(80).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  source: z.string().trim().min(1).max(80).default("website"),
  locale: z.enum(["al", "sq", "en", "it"]).default("en"),
  type: z.enum(["CUSTOM_PROJECT", "FREELANCE_SERVICE", "GENERAL_ENQUIRY"]).default("GENERAL_ENQUIRY"),
  consent: z.union([z.literal("true"), z.literal(true)]),
  companyWebsite: z.string().max(240).optional().default("")
});

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Lead storage is not configured. Please contact us by email." }, { status: 503 });
  try {
    const parsed = leadSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check the required fields and consent." }, { status: 400 });
    if (parsed.data.companyWebsite) return NextResponse.json({ ok: true }, { status: 201 });
    if (!(await rateLimit(request, "lead", 5, 15 * 60 * 1000))) return NextResponse.json({ error: "Too many requests. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": "900" } });
    const currentUser = await getCurrentUser();
    const lead = await prisma.lead.create({ data: {
      userId: currentUser?.id || null, name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone || null, company: parsed.data.company || null,
      service: parsed.data.service || null, budget: parsed.data.budget || null, timeline: parsed.data.timeline || null,
      description: parsed.data.description || null, locale: parsed.data.locale, type: parsed.data.type,
      source: parsed.data.source, consent: true
    }, select: { id: true, name: true, email: true, source: true, service: true } });
    const summary = "New website enquiry\n\nName: " + lead.name + "\nEmail: " + lead.email + "\nService: " + (lead.service || "Not specified") + "\nSource: " + lead.source;
    const notifications = await Promise.allSettled([notifyAdmin("New website enquiry", summary), sendAutomation("lead.created", lead)]);
    if (notifications.some((result) => result.status === "rejected")) console.error("A lead notification integration failed.");
    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to submit your enquiry right now." }, { status: 500 }); }
}
