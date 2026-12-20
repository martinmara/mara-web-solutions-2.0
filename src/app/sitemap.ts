import type { MetadataRoute } from "next";
import { locales, services, projects } from "@/lib/content";
export default function sitemap():MetadataRoute.Sitemap{
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://marawebsolutions.com";
 return locales.flatMap(locale=>[
  {url:`${base}/${locale}`,lastModified:new Date(),changeFrequency:"weekly" as const,priority:1},
  ...services.map(s=>({url:`${base}/${locale}/services/${s.slug}`,lastModified:new Date(),changeFrequency:"monthly" as const,priority:.8})),
  ...projects.map(p=>({url:`${base}/${locale}/projects/${p.slug}`,lastModified:new Date(),changeFrequency:"monthly" as const,priority:.7}))
 ]);
}
