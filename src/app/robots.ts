import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/", "/al/dashboard", "/en/dashboard", "/it/dashboard"] }, sitemap: base + "/sitemap.xml" };
}
