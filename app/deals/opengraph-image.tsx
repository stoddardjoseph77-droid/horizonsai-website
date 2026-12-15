import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "Off-market CRE deals, matched to your buy box";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard("Free newsletter · every two weeks", "Off-market CRE deals, matched to your buy box.", "horizonsai.co/deals");
}
