import type { Metadata } from "next";
import SignupForm from "@/components/SignupForm";
import NlDealCard from "@/components/NlDealCard";
import { HzHeader, HzFooter } from "@/components/HzChrome";
import { getDeals } from "@/lib/content";
import "../hz.css";

const TITLE = "Off-Market CRE Deals, Matched to Your Buy Box | HorizonsAI";
const DESC =
  "A free newsletter every two weeks: the top off-market commercial real estate opportunities we find, filtered to your markets, asset class and deal size.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/deals" },
  openGraph: {
    title: "Off-market CRE deals, matched to your buy box",
    description: DESC,
    url: "https://www.horizonsai.co/deals",
    siteName: "HorizonsAI",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Off-market CRE deals, matched to your buy box", description: DESC },
};

export default function DealsPage() {
  const deals = getDeals();
  // The sample card shows the format. Once real deals exist, show the newest real one.
  const feature = deals.find((d) => !d.sample && d.status !== "gone") || deals.find((d) => d.sample);
  const realCount = deals.filter((d) => !d.sample).length;

  return (
    <div className="hz">
      <HzHeader active="deals" />
      <main>
        <section className="dl-hero">
          <div className="wrap dl-hero-g">
            <SignupForm placement="deals-page" as="h1" />
            <div>
              <p className="label" style={{ marginBottom: 18 }}>What you get</p>
              <ul className="dl-get">
                <li>
                  <i>01</i>
                  <span>
                    <strong>Real off-market deals</strong>
                    A few properties each issue, found in public filings and county records before a broker lists them.
                  </span>
                </li>
                <li>
                  <i>02</i>
                  <span>
                    <strong>Filtered to your buy box</strong>
                    Tell us your market, asset class and deal size, and the deals you get are picked for that.
                  </span>
                </li>
                <li>
                  <i>03</i>
                  <span>
                    <strong>One short market piece</strong>
                    A few hundred words on what is moving sellers right now. Past pieces are on <a href="/insights">Insights</a>.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {feature && (
          <section className="sec sec-auto">
            <div className="wrap">
              <div className="sec-head">
                <span className="sec-n">{feature.sample ? "What a deal looks like" : "Latest deal"}</span>
                <span className="sec-r"></span>
              </div>
              <div className="dc-list" style={{ maxWidth: 460 }}>
                <NlDealCard deal={feature} />
              </div>
              {realCount > 1 && (
                <p style={{ marginTop: 20 }}>
                  <a href="/deals/all">See all current deals &rarr;</a>
                </p>
              )}
            </div>
          </section>
        )}
      </main>
      <HzFooter />
    </div>
  );
}
