import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SignupForm from "@/components/SignupForm";
import { HzHeader, HzFooter } from "@/components/HzChrome";
import { ArticleSchema } from "@/components/NlSchema";
import { getInsight, getInsights, fmtDate } from "@/lib/content";
import "../../hz.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getInsights({ includeDrafts: true }).map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getInsight(params.slug);
  if (!p) return {};
  const url = `https://www.horizonsai.co/insights/${p.slug}`;
  return {
    title: `${p.title} | HorizonsAI`,
    description: p.summary,
    alternates: { canonical: `/insights/${p.slug}` },
    robots: p.draft ? { index: false, follow: false } : undefined,
    openGraph: { title: p.title, description: p.summary, url, siteName: "HorizonsAI", type: "article", publishedTime: p.date, authors: ["Joey Stoddard"] },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary },
  };
}

export default function InsightPage({ params }: { params: { slug: string } }) {
  const p = getInsight(params.slug);
  if (!p) notFound();
  return (
    <div className="hz">
      {!p.draft && <ArticleSchema title={p.title} description={p.summary} date={p.date} slug={p.slug} />}
      <HzHeader active="insights" />
      <main>
        <article className="art">
          <div className="wrap">
            <div className="art-in">
              {p.draft && <p className="draft-note">Draft preview. This post is not listed or indexed.</p>}
              <p className="label">Insight</p>
              <h1 className="art-h display">{p.title}</h1>
              <p className="art-by">
                By <b>Joey Stoddard</b>, Horizons AI · {fmtDate(p.date)} · {p.readMinutes} min read
              </p>
              <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
              <div className="art-cta">
                <p>Want us to pull deals like this for your buy box?</p>
                <a className="btn" href={`/book-a-call?source=insight-${encodeURIComponent(p.slug)}`}>Book 15 minutes</a>
              </div>
            </div>
          </div>
        </article>
        <section className="nl-band">
          <div className="wrap nl-band-in">
            <SignupForm placement="insight-page" headline="Get deals like this in your buy box every two weeks." />
          </div>
        </section>
      </main>
      <HzFooter signup={false} />
    </div>
  );
}
