import type { Metadata } from "next";
import SignupForm from "@/components/SignupForm";
import { HzHeader, HzFooter } from "@/components/HzChrome";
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

        <section className="sec sec-auto">
          <div className="wrap">
            <div className="sec-head">
              <span className="sec-n">What a deal looks like</span>
              <span className="sec-r"></span>
            </div>
            {/* Format example from the newsletter brief, not a real property. */}
            <div className="dc">
              <div className="bdg-row">
                <span className="bdg bdg-sample">Example</span>
                <span className="bdg">Multifamily</span>
                <span className="bdg">Midwest</span>
              </div>
              <h2 className="dc-t">48-Unit Multifamily, Held 22 Years</h2>
              <p className="dc-m">Ohio · 48 units · 42,000 SF · Built 1978</p>
              <p className="dc-s">Long hold (22 yrs) · Loan matures Q2 2027</p>
            </div>
          </div>
        </section>
      </main>
      <HzFooter signup={false} />
    </div>
  );
}
