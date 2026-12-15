import type { Metadata } from "next";
import Link from "next/link";
import SignupForm from "@/components/SignupForm";
import { HzHeader, HzFooter } from "@/components/HzChrome";
import { getInsights, fmtDate } from "@/lib/content";
import "../hz.css";

const DESC =
  "Short pieces on what is moving commercial real estate sellers: loan maturities, long holds, estates and county filings. From the HorizonsAI newsletter.";

export const metadata: Metadata = {
  title: "CRE Market Insights | HorizonsAI",
  description: DESC,
  alternates: { canonical: "/insights" },
  openGraph: { title: "CRE Market Insights | HorizonsAI", description: DESC, url: "https://www.horizonsai.co/insights", siteName: "HorizonsAI", type: "website" },
  twitter: { card: "summary_large_image", title: "CRE Market Insights | HorizonsAI", description: DESC },
};

export default function InsightsPage() {
  const posts = getInsights();
  return (
    <div className="hz">
      <HzHeader active="insights" />
      <main>
        <section className="nl-band">
          <div className="wrap nl-band-in">
            <SignupForm placement="insight-page" />
          </div>
        </section>
        <section className="sec sec-auto">
          <div className="wrap">
            <div className="sec-head"><span className="sec-n">Insights</span><span className="sec-r"></span></div>
            <h1 className="h2 display" style={{ marginBottom: 30 }}>What is moving sellers.</h1>
            {posts.length === 0 ? (
              <p className="in-empty">The first piece goes out with the January issue.</p>
            ) : (
              <ul className="in-list">
                {posts.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/insights/${p.slug}`}>
                      <span className="in-meta">{fmtDate(p.date)} · {p.readMinutes} min read</span>
                      <span>
                        <span className="in-t" style={{ display: "block" }}>{p.title}</span>
                        <span className="in-s" style={{ display: "block" }}>{p.summary}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <HzFooter signup={false} />
    </div>
  );
}
