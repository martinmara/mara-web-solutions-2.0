import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminUser, recordAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOrigin } from "@/lib/security";

const image = z.string().trim().max(500).refine((value) => !value || value.startsWith("/") && !value.startsWith("//") || /^https:\/\//i.test(value), "Use a secure URL or a site-relative path.");
const schema = z.object({ slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/), name: z.string().trim().min(2).max(180), category: z.string().trim().min(2).max(100), summary: z.string().trim().min(2).max(3000), description: z.string().trim().min(2).max(12000), websiteUrl: z.string().trim().max(500).nullable(), technologies: z.array(z.string().trim().min(1).max(80)).max(20), challenge: z.string().max(4000).nullable(), solution: z.string().max(8000).nullable(), outcome: z.string().max(3000).nullable(), metaTitle: z.string().max(180).nullable(), metaDescription: z.string().max(320).nullable(), featured: z.boolean(), published: z.boolean(), desktopImage: image, mobileImage: image });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Check the project details and screenshot locations." }, { status: 400 });
    const { desktopImage, mobileImage, ...data } = parsed.data;
    const project = await prisma.portfolioProject.create({ data: { ...data, websiteUrl: data.websiteUrl || null, challenge: data.challenge || null, solution: data.solution || null, outcome: data.outcome || null, metaTitle: data.metaTitle || null, metaDescription: data.metaDescription || null, image: desktopImage || null, images: { create: [desktopImage ? { url: desktopImage, alt: data.name + " desktop website screenshot", kind: "desktop" } : null, mobileImage ? { url: mobileImage, alt: data.name + " mobile website screenshot", kind: "mobile" } : null].filter(Boolean) as { url: string; alt: string; kind: string }[] } } });
    await recordAudit(admin.id, "portfolio.created", "PortfolioProject", project.id);
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Unique constraint")) return NextResponse.json({ error: "That project slug already exists." }, { status: 409 });
    return NextResponse.json({ error: "Unable to create this project." }, { status: 500 });
  }
}
