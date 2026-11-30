import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/* Search and AI crawlers may read every public page; internal routes stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/gpt_campaigns/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
