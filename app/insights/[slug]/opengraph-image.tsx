import { ogCard, OG_SIZE } from "@/lib/og";
import { getInsight, getInsights } from "@/lib/content";

export const alt = "HorizonsAI insight";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getInsights({ includeDrafts: true }).map((p) => ({ slug: p.slug }));
}

export default function Image({ params }: { params: { slug: string } }) {
  const p = getInsight(params.slug);
  return ogCard("Insight · Joey Stoddard", p?.title || "HorizonsAI Insights", "horizonsai.co/insights");
}
