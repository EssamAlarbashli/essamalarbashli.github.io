/** Facts for search engines. Nothing here is drawn on the page. */
export const JsonLd = ({ data }: { data: object[] }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c') }} />
);
