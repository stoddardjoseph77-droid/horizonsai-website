import type { Metadata } from "next";
import NlDealCard from "@/components/NlDealCard";
import { HzHeader, HzFooter } from "@/components/HzChrome";
import { getDeals } from "@/lib/content";
import "../../hz.css";

export const metadata: Metadata = {
  title: "All Current Deals | HorizonsAI",
  description: "Every off-market deal from the HorizonsAI newsletter, newest first.",
  robots: { index: false, follow: true },
};

export default function AllDealsPage() {
  const deals = getDeals().filter((d) => !d.sample);
  return (
    <div className="hz">
      <HzHeader active="deals" />
      <main>
        <section className="sec sec-auto">
          <div className="wrap">
            <div className="sec-head"><span className="sec-n">All deals</span><span className="sec-r"></span></div>
            <h1 className="h2 display" style={{ marginBottom: 30 }}>Deals from the newsletter.</h1>
            {deals.length === 0 ? (
              <p className="in-empty">The first deals go out with the January issue.</p>
            ) : (
              <div className="dc-list">
                {deals.map((d) => (
                  <NlDealCard key={d.slug} deal={d} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <HzFooter />
    </div>
  );
}
