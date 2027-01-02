/** Questions that open one by one. Works without any script. */
export default function Faq({ items }: { items: [string, string][] }) {
  return <div className="x-faq">{items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>;
}
