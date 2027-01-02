/** Facts for search engines. Only put in what the page itself shows. */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so that text from the database can never close the script.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}
