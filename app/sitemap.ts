import type { MetadataRoute } from "next";
import { getInsights } from "@/lib/content";

const BASE_URL = "https://www.horizonsai.co";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: `${BASE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/how-we-find-deals`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/book-a-call`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/deals`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/insights`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...getInsights().map((p) => ({
      url: `${BASE_URL}/insights/${p.slug}`,
      lastModified: p.date ? new Date(`${p.date}T12:00:00Z`) : lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
