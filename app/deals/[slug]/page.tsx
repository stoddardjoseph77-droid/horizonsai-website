import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SignupForm from "@/components/SignupForm";
import { DealBadges } from "@/components/NlDealCard";
import { HzHeader, HzFooter } from "@/components/HzChrome";
import { getDeal, getDeals, fmtDate } from "@/lib/content";
import "../../hz.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getDeals().map((d) => ({ slug: d.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const d = getDeal(params.slug);
  if (!d) return {};
  const desc = `${d.assetClass} in ${d.location}, ${d.state}. ${d.size}. ${d.ownerSignal}.`;
  return {
    title: `${d.title} | HorizonsAI Deals`,
    description: desc,
    // Deals go stale, so deal pages stay out of search results.
    robots: { index: false, follow: true },
    openGraph: { title: d.title, description: desc, url: `https://www.horizonsai.co/deals/${d.slug}`, siteName: "HorizonsAI", type: "article", images: ["/deals/opengraph-image"] },
    twitter: { card: "summary_large_image", title: d.title, description: desc, images: ["/deals/opengraph-image"] },
  };
}

export default function DealPage({ params }: { params: { slug: string } }) {
  const d = getDeal(params.slug);
  if (!d) notFound();
  const gone = d.status === "gone";

  const facts: [string, string | undefined][] = [
    ["Location", d.address ? `${d.address}, ${d.location}, ${d.state}` : `${d.location}, ${d.state}`],
    ["Size", d.size],
    ["Year built", d.yearBuilt],
    ["Estimated value", d.estValue],
    ["Owner signal", d.ownerSignal],
  ];

  return (
    <div className="hz">
      <HzHeader active="deals" />
      <main>
        <article className="dp">
          <div className="wrap">
            <div className="dp-top">
              <DealBadges deal={d} />
              <h1 className="dp-h display">{d.title}</h1>
              <p className="dp-date">From the issue of {fmtDate(d.issueDate)}</p>
            </div>

            <div className="dp-g">
              <div>
                {d.photo && (
                  <figure className="dp-photo" style={{ margin: "0 0 24px" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.photo} alt={d.photoAlt || d.title} />
                  </figure>
                )}
                <dl className="kf">
                  {facts
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                </dl>
                <section className="dp-why">
                  <h2>Why it&rsquo;s interesting</h2>
                  <p>{d.whyInteresting}</p>
                </section>
                {d.keyFacts && d.keyFacts.length > 0 && (
                  <section className="dp-more">
                    <h2>Key facts</h2>
                    <ul>
                      {d.keyFacts.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <aside>
                {gone ? (
                  <div className="lock">
                    <p className="dp-gone">This one&rsquo;s off the table. Get the next ones in your inbox.</p>
                    <SignupForm placement="deal-page" variant="compact" headline="Get the next ones." hideSub as="h2" />
                  </div>
                ) : (
                  <div className="lock">
                    {/* Placeholder only. No owner data exists in this page, its JSON or any API. */}
                    <div className="lock-card" aria-hidden="true">
                      <div className="lock-rows">
                        <div><b>Owner name</b><span style={{ width: "70%" }} /></div>
                        <div><b>Entity</b><span style={{ width: "85%" }} /></div>
                        <div><b>Direct phone</b><span style={{ width: "50%" }} /></div>
                        <div><b>Email</b><span style={{ width: "64%" }} /></div>
                      </div>
                    </div>
                    <p className="lock-cap">🔒 Owner contact unlocked on a quick call</p>
                    <p className="lock-labels">
                      <span>Owner name</span><span>Entity</span><span>Direct phone</span><span>Email</span>
                    </p>
                    <a className="btn btn-lg" href={`/book-a-call?deal=${encodeURIComponent(d.slug)}&source=deal-page`}>
                      Get owner contact, book 15 minutes
                    </a>
                    <p className="lock-note">Free. We don&rsquo;t broker and take no fee on anything you buy.</p>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </article>

        {!gone && (
          <section className="nl-band">
            <div className="wrap nl-band-in">
              <SignupForm placement="deal-page" headline="Get deals like this in your buy box every two weeks." />
            </div>
          </section>
        )}
      </main>
      <HzFooter />
    </div>
  );
}
