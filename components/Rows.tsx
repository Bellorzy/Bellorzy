import Go from "./Go";

export type Row = { title: string; text?: React.ReactNode; href: string; go: string; note?: string };
/** Pages to go to, one under the other, with a line between them. The link says where it goes. */
export default function Rows({ items }: { items: Row[] }) {
  return (
    <ul className="n-rows">
      {items.map((r) => <li key={r.title}><Go href={r.href}><div><h3>{r.title}</h3>{r.note && <small>{r.note}</small>}</div><p>{r.text}</p><span>{r.go}</span></Go></li>)}
    </ul>
  );
}
