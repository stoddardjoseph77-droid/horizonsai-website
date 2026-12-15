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
              <details className="dc-x">
                <summary>
                  <span className="dc-open">See full details</span>
                  <span className="dc-close">Hide details</span>
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                    <path d="M6 1v10M1.5 6.5L6 11l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </summary>
                <dl>
                  <div><dt>Estimated value</dt><dd>~$4.5M–$5.2M</dd></div>
                  <div><dt>Land</dt><dd>2.1 acres</dd></div>
                  <div><dt>Building</dt><dd>48 units, 42,000 SF</dd></div>
                  <div><dt>Year built</dt><dd>1978</dd></div>
                  <div><dt>Owner</dt><dd>Held for 22 years</dd></div>
                  <div><dt>Loan</dt><dd>Comes due Q2 2027</dd></div>
                </dl>
                <p className="dc-why">
                  <b>Why it&rsquo;s interesting</b>
                  The owner has held this property for 22 years, and the loan comes due in Q2 2027.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <HzFooter signup={false} />
    </div>
  );
}
