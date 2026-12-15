import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/* Insights live as markdown files in /content/insights, read at build
   time. See content/README.md. */

const ROOT = path.join(process.cwd(), "content");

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

function readDir(dir: string, ext: string) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(ext) && !f.startsWith("_"))
    .map((f) => ({ file: f, text: fs.readFileSync(path.join(full, f), "utf8") }));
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
