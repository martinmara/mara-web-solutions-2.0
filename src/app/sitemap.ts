import type { MetadataRoute } from "next";
import { locales, serviceSlugs, projects } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
  return locales.flatMap((locale) => [
    { url: base + "/" + locale, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1 },
    ...serviceSlugs.map((slug) => ({ url: base + "/" + locale + "/services/" + slug, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((project) => ({ url: base + "/" + locale + "/projects/" + project.slug, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 }))
  ]);
}
