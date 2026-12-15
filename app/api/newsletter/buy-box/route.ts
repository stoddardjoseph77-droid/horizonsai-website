import { NextResponse } from "next/server";
import { ASSET_CLASSES, DEAL_SIZES, EMAIL_RE, REGIONS, buyBoxGroup } from "@/lib/newsletter";

/* Step 2 of the signup form. The Loops form endpoint cannot change
   properties on a contact that already exists, so the buy box goes
   through here with the secret API key. The key is read only on the
   server and never returned or logged. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LOOPS = "https://app.loops.so/api/v1";
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

// Per-instance limiter. Serverless instances do not share it, so it slows
// abuse down without being a hard guarantee.
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    hits.forEach((v, k) => {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    });
  }
  return recent.length > MAX_PER_WINDOW;
}

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (limited(ip)) return fail(429, "Too many requests. Wait a minute and try again.");

  const key = process.env.LOOPS_API_KEY;
  if (!key) {
    console.error("[buy-box] LOOPS_API_KEY is not set");
    return fail(500, "Could not save your buy box right now. Please try again later.");
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid request.");
  }

  const email = str(body.email).toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail(400, "Enter a valid email address.");

  // Accept only the labels the form offers. Anything else is dropped.
  const region = (REGIONS as readonly string[]).includes(str(body.region)) ? str(body.region) : "";
  const dealSize = (DEAL_SIZES as readonly string[]).includes(str(body.dealSize)) ? str(body.dealSize) : "";
  const rawAssets = Array.isArray(body.assetClasses) ? body.assetClasses : [];
  const assets = (ASSET_CLASSES as readonly string[]).filter((a) => rawAssets.includes(a));
  const notes = str(body.notes).slice(0, 500);

  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  try {
    // Update only a contact that Step 1 already created. Loops' update
    // call creates a contact when none exists, which would let this route
    // add arbitrary emails to the list.
    const found = await fetch(`${LOOPS}/contacts/find?email=${encodeURIComponent(email)}`, {
      headers,
      cache: "no-store",
    });
    if (!found.ok) {
      console.error("[buy-box] find failed", found.status);
      return fail(502, "Could not save your buy box. Please try again.");
    }
    const list = (await found.json()) as unknown[];
    if (!Array.isArray(list) || list.length === 0) {
      return fail(404, "We could not find that email on the list. Sign up first, then add your buy box.");
    }

    const res = await fetch(`${LOOPS}/contacts/update`, {
      method: "PUT",
      headers,
      cache: "no-store",
      body: JSON.stringify({
        email,
        region,
        assetClass: assets.join(", "),
        dealSize,
        buyBoxGroup: buyBoxGroup(assets),
        // Sent only when filled in, so an empty answer never depends on the
        // buyBoxNotes property existing in Loops.
        ...(notes ? { buyBoxNotes: notes } : {}),
      }),
    });
    if (!res.ok) {
      console.error("[buy-box] update failed", res.status);
      return fail(502, "Could not save your buy box. Please try again.");
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[buy-box] network error calling Loops");
    return fail(502, "Could not save your buy box. Please try again.");
  }
}
