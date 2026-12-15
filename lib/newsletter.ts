/* Newsletter config shared by the signup form, the slide-in and the
   buy-box API route. Option labels are sent to Loops as-is, so the
   newsletter segments depend on these exact strings. */

export const LOOPS_FORM_ENDPOINT =
  "https://app.loops.so/api/newsletter-form/cmxnrsdn7006o0k0vf9bv1h97";

export const REGIONS = [
  "Northeast",
  "Southeast",
  "Midwest",
  "Texas",
  "Southwest",
  "West / Mountain",
  "West Coast",
  "National / multiple regions",
] as const;

export const ASSET_CLASSES = [
  "Multifamily",
  "Industrial / Flex",
  "Retail",
  "Office",
  "Self-Storage",
  "Mobile Home / RV Parks",
  "Land",
  "Hospitality",
  "Mixed-use",
] as const;

export const DEAL_SIZES = [
  "Under $2M",
  "$2M–$5M",
  "$5M–$15M",
  "$15M–$50M",
  "$50M+",
] as const;

export type Placement =
  | "homepage"
  | "footer"
  | "deals-page"
  | "slide-in"
  | "deal-page"
  | "insight-page";

export type BuyBoxGroup =
  | "multifamily"
  | "industrial"
  | "retail-office"
  | "storage-mhp-land"
  | "mixed"
  | "none";

const GROUP_OF: Record<string, Exclude<BuyBoxGroup, "none">> = {
  Multifamily: "multifamily",
  "Industrial / Flex": "industrial",
  Retail: "retail-office",
  Office: "retail-office",
  "Self-Storage": "storage-mhp-land",
  "Mobile Home / RV Parks": "storage-mhp-land",
  Land: "storage-mhp-land",
  Hospitality: "mixed",
  "Mixed-use": "mixed",
};

/** Maps the selected asset classes to the one group the newsletter
 *  segments on. Unknown labels are ignored. */
export function buyBoxGroup(assetClasses: readonly string[]): BuyBoxGroup {
  const groups = new Set<string>();
  for (const a of assetClasses) {
    const g = GROUP_OF[a];
    if (g) groups.add(g);
  }
  if (groups.size === 0) return "none";
  if (groups.size > 1 || groups.has("mixed")) return "mixed";
  return Array.from(groups)[0] as BuyBoxGroup;
}

/** The `source` value for Loops: the placement, plus a channel suffix
 *  when the visitor came from a tagged link (?ref=linkedin or utm_source). */
export function sourceFor(placement: Placement): string {
  if (typeof window === "undefined") return placement;
  const q = new URLSearchParams(window.location.search);
  let ch = q.get("ref") || q.get("utm_source") || "";
  if (!ch) {
    try {
      ch = sessionStorage.getItem("hz_ref") || "";
    } catch {
      /* storage blocked */
    }
  } else {
    try {
      sessionStorage.setItem("hz_ref", ch);
    } catch {
      /* storage blocked */
    }
  }
  ch = ch.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32);
  return ch ? `${placement}-${ch}` : placement;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LS = {
  subscribed: "hz_subscribed",
  email: "hz_email",
  /** Set when the slide-in first shows (or is dismissed); it stays hidden 30 days. */
  slideSeenAt: "hz_slide_seen_at",
} as const;
