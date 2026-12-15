import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/* Deals and insights live as files in /content, read at build time.
   Add a deal: copy a file in content/deals/ and change the fields.
   Add an insight: copy a file in content/insights/ (markdown with a
   front-matter block). See content/README.md. */

const ROOT = path.join(process.cwd(), "content");

export type DealStatus = "available" | "under-review" | "gone";

export type Deal = {
  slug: string;
  title: string;
  assetClass: string;
  region: string;
  state: string;
  location: string;
  /** Optional exact address. Leave empty to show only the location. */
  address?: string;
  size: string;
  yearBuilt?: string;
  estValue?: string;
  ownerSignal: string;
  whyInteresting: string;
  keyFacts?: string[];
  /** Path under /public, e.g. /deals/midwest-48-unit.jpg */
  photo?: string;
  photoAlt?: string;
  issueDate: string;
  status: DealStatus;
  /** Sample deals show a "Sample" badge and are left out of /deals/all. */
  sample?: boolean;
};

export type Insight = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  /** Draft posts render at their URL for preview but are noindex and left
   *  out of /insights and the sitemap. */
  draft?: boolean;
  readMinutes: number;
  html: string;
};

/* Owner fields are never part of a deal. If someone adds one to a deal file
   by mistake, the build stops instead of shipping it in the page. */
const FORBIDDEN = /owner(name|entity|phone|email|contact)|^(phone|email|contact)$/i;

function readDir(dir: string, ext: string) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(ext) && !f.startsWith("_"))
    .map((f) => ({ file: f, text: fs.readFileSync(path.join(full, f), "utf8") }));
}

export function getDeals(): Deal[] {
  return readDir("deals", ".json")
    .map(({ file, text }) => {
      const d = JSON.parse(text) as Deal & Record<string, unknown>;
      for (const k of Object.keys(d)) {
        if (FORBIDDEN.test(k)) {
          throw new Error(`content/deals/${file}: field "${k}" looks like owner data. Owner data must not be in deal files.`);
        }
      }
      if (!d.slug || d.slug !== file.replace(/\.json$/, "")) {
        throw new Error(`content/deals/${file}: slug must match the file name.`);
      }
      return d as Deal;
    })
    .sort((a, b) => b.issueDate.localeCompare(a.issueDate));
}

export function getDeal(slug: string) {
  return getDeals().find((d) => d.slug === slug);
}

function parseFrontMatter(text: string) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {} as Record<string, string>, body: text };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    data[line.slice(0, i).trim()] = line
      .slice(i + 1)
      .trim()
      .replace(/^["'](.*)["']$/, "$1");
  }
  return { data, body: m[2] };
}

export function getInsights({ includeDrafts = false } = {}): Insight[] {
  return readDir("insights", ".md")
    .map(({ file, text }) => {
      const { data, body } = parseFrontMatter(text);
      const words = body.split(/\s+/).filter(Boolean).length;
      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title || file,
        date: data.date || "",
        summary: data.summary || "",
        draft: data.draft === "true",
        readMinutes: Math.max(1, Math.round(words / 230)),
        html: marked.parse(body, { async: false }) as string,
      };
    })
    .filter((p) => includeDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getInsight(slug: string) {
  return getInsights({ includeDrafts: true }).find((p) => p.slug === slug);
}

export function fmtDate(iso: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
