import { getFreelance, getProjects, getService, getServices } from "@/lib/content";
import { prisma } from "@/lib/prisma";

type PublicItem = { slug: string; title: string; category: string; description: string; summary: string; priceFrom: number | null; turnaround: string | null; deliverables: string[]; detail: string };

function fallbackCatalog(locale: string) {
  const main: PublicItem[] = getServices(locale).map((service) => ({ slug: service.slug, title: service.title, category: service.category, description: service.description, summary: service.description, priceFrom: null, turnaround: service.turnaround, deliverables: ["Discovery and requirements", "Design and development", "Testing and refinement", "Launch and handover"], detail: service.description }));
  const cheap: PublicItem[] = getFreelance(locale).map((service) => ({ slug: service.slug, title: service.title, category: locale === "it" ? "Servizio freelance" : locale === "al" || locale === "sq" ? "Shërbim freelance" : "Freelance service", description: service.detail, summary: service.detail, priceFrom: service.price, turnaround: service.turnaround, deliverables: service.deliverables, detail: service.detail }));
  return { main, freelance: cheap };
}

export async function getPublicCatalog(locale: string) {
  const fallback = fallbackCatalog(locale);
  if (!process.env.DATABASE_URL) return fallback;
  try {
    const rows = await prisma.service.findMany({ where: { locale }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
    if (!rows.length) return fallback;
    const bySlug = new Map(rows.map((row) => [row.slug, row]));
    const merge = (items: PublicItem[]) => items.flatMap((item) => {
      const row = bySlug.get(item.slug);
      if (!row) return [item];
      if (!row.published) return [];
      return [{ ...item, title: row.title, category: row.category, description: row.description, summary: row.summary, priceFrom: row.priceFrom === null ? null : Number(row.priceFrom), turnaround: row.turnaround || item.turnaround }];
    });
    const main = merge(fallback.main);
    const freelance = merge(fallback.freelance);
    const known = new Set([...fallback.main, ...fallback.freelance].map((item) => item.slug));
    for (const row of rows) {
      if (!known.has(row.slug) && row.published) main.push({ slug: row.slug, title: row.title, category: row.category, description: row.description, summary: row.summary, priceFrom: row.priceFrom === null ? null : Number(row.priceFrom), turnaround: row.turnaround, deliverables: Array.isArray(row.deliverables) ? row.deliverables.filter((item): item is string => typeof item === "string") : [], detail: row.description });
    }
    return { main, freelance };
  } catch {
    return fallback;
  }
}

export async function getPublicService(slug: string, locale: string) {
  const fallback = getService(slug, locale);
  if (!process.env.DATABASE_URL) return fallback;
  try {
    const row = await prisma.service.findUnique({ where: { slug_locale: { slug, locale } } });
    if (row) {
      if (!row.published) return null;
      const old = fallback;
      return {
        slug: row.slug, title: row.title, category: row.category, description: row.description, summary: row.summary,
        detail: row.description, priceFrom: row.priceFrom === null ? null : Number(row.priceFrom), turnaround: row.turnaround || old?.turnaround || "Scoped to your project",
        deliverables: Array.isArray(row.deliverables) ? row.deliverables.filter((item): item is string => typeof item === "string") : old?.deliverables || []
      };
    }
  } catch { return fallback; }
  return fallback;
}

export async function getActiveCampaign() {
  if (!process.env.DATABASE_URL) return null;
  try {
    const now = new Date();
    const offers = await prisma.offer.findMany({ where: { active: true, popupEnabled: true, startsAt: { lte: now }, endsAt: { gte: now } }, include: { codes: { where: { active: true }, orderBy: { createdAt: "asc" } } }, orderBy: { endsAt: "asc" }, take: 20 });
    const offer = offers.find((item) => (item.maxRedemptions === null || item.redemptions < item.maxRedemptions) && item.codes.some((code) => code.maxRedemptions === null || code.redemptions < code.maxRedemptions));
    if (!offer) return null;
    const code = offer.codes.find((item) => item.maxRedemptions === null || item.redemptions < item.maxRedemptions);
    return code ? { slug: offer.slug, title: offer.title, description: offer.description, discountType: offer.discountType, discountValue: Number(offer.discountValue), code: code.code, frequencyDays: Math.max(1, Math.min(offer.popupFrequencyDays, 90)), endsAt: offer.endsAt.toISOString() } : null;
  } catch { return null; }
}

export async function isServiceSaved(userId: string, slug: string, locale: string) {
  if (!process.env.DATABASE_URL) return false;
  try { return Boolean(await prisma.savedService.findFirst({ where: { userId, service: { slug, locale } }, select: { userId: true } })); }
  catch { return false; }
}

export async function getPublicProjects(locale: string) {
  const fallback = getProjects(locale).map((project) => ({
    ...project,
    description: project.summary,
    challenge: null as string | null,
    solution: null as string | null,
    outcome: null as string | null,
    desktopImage: null as string | null,
    mobileImage: null as string | null
  }));
  if (!process.env.DATABASE_URL) return fallback;
  try {
    const rows = await prisma.portfolioProject.findMany({ include: { images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] });
    if (!rows.length) return fallback;
    const bySlug = new Map(rows.map((row) => [row.slug, row]));
    const merged = fallback.flatMap((item) => {
      const row = bySlug.get(item.slug);
      if (!row) return [item];
      if (!row.published) return [];
      const technologies = Array.isArray(row.technologies) ? row.technologies.filter((value): value is string => typeof value === "string") : [];
      return [{
        slug: row.slug, name: row.name, category: row.category, summary: row.summary, description: row.description,
        stack: technologies.length ? technologies.join(" / ") : item.stack, href: row.websiteUrl || item.href,
        challenge: row.challenge, solution: row.solution, outcome: row.outcome,
        desktopImage: row.images.find((image) => image.kind === "desktop")?.url || row.image,
        mobileImage: row.images.find((image) => image.kind === "mobile")?.url || null
      }];
    });
    const known = new Set(fallback.map((item) => item.slug));
    for (const row of rows) {
      if (known.has(row.slug) || !row.published) continue;
      const technologies = Array.isArray(row.technologies) ? row.technologies.filter((value): value is string => typeof value === "string") : [];
      merged.push({
        slug: row.slug, name: row.name, category: row.category, summary: row.summary, description: row.description,
        stack: technologies.join(" / "), href: row.websiteUrl || "#", challenge: row.challenge, solution: row.solution, outcome: row.outcome,
        desktopImage: row.images.find((image) => image.kind === "desktop")?.url || row.image,
        mobileImage: row.images.find((image) => image.kind === "mobile")?.url || null
      });
    }
    return merged;
  } catch { return fallback; }
}

export async function getPublicProject(slug: string, locale: string) {
  return (await getPublicProjects(locale)).find((item) => item.slug === slug) || null;
}
