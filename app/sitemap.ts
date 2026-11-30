import type { MetadataRoute } from "next";
import { campaigns } from "@/lib/gpt_campaigns";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/campaigns`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...campaigns.map((trip) => ({ url: `${SITE_URL}/campaigns/${trip.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/apply`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/enquire`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
