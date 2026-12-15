export function ArticleSchema({ title, description, date, slug }: { title: string; description: string; date: string; slug: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished: date,
    author: { "@type": "Person", name: "Joey Stoddard" },
    publisher: { "@type": "Organization", name: "HorizonsAI", url: "https://www.horizonsai.co" },
    mainEntityOfPage: `https://www.horizonsai.co/insights/${slug}`,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
