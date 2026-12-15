import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "CRE market insights from HorizonsAI";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard("Insights", "What is moving commercial real estate sellers.", "horizonsai.co/insights");
}
