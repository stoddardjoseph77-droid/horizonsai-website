import Link from "next/link";
import type { Deal } from "@/lib/content";
import { fmtDate } from "@/lib/content";

const STATUS_LABEL = { available: "Available", "under-review": "Under review", gone: "Gone" } as const;

export function DealBadges({ deal }: { deal: Deal }) {
  return (
    <div className="bdg-row">
      {deal.sample && <span className="bdg bdg-sample">Sample</span>}
      <span className="bdg">{deal.assetClass}</span>
      <span className="bdg">{deal.region}</span>
      <span className={`bdg bdg-${deal.status}`}>{STATUS_LABEL[deal.status]}</span>
    </div>
  );
}

export default function NlDealCard({ deal }: { deal: Deal }) {
  return (
    <Link className="dc" href={`/deals/${deal.slug}`}>
      <DealBadges deal={deal} />
      <h3 className="dc-t">{deal.title}</h3>
      <p className="dc-m">
        {deal.location}, {deal.state} · {deal.size}
      </p>
      <p className="dc-s">{deal.ownerSignal}</p>
      <span className="dc-go">
        {deal.sample ? "See a sample deal page" : `Issue of ${fmtDate(deal.issueDate)}`} &rarr;
      </span>
    </Link>
  );
}
