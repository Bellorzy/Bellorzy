import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders user-written markdown. Raw HTML is ignored and unsafe link protocols are stripped. */
const words = (n: React.ReactNode): string => (typeof n === "string" ? n : Array.isArray(n) ? n.map(words).join("") : n && typeof n === "object" && "props" in n ? words((n as React.ReactElement<{ children?: React.ReactNode }>).props.children) : "");
const idOf = (s: string) => `s-${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}`;
/** The main headings of a text, outside code. */
export const headings = (md: string) => md.replace(/```[\s\S]*?```/g, "").split("\n").flatMap((l) => { const m = /^##\s+(.+?)\s*#*$/.exec(l); const t = m?.[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, ""); return t ? [{ text: t, id: idOf(t) }] : []; });

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{ h1: ({ children }) => <h2 id={idOf(words(children))}>{children}</h2>, h2: ({ children }) => <h2 id={idOf(words(children))}>{children}</h2>, pre: ({ children }) => <pre tabIndex={0}>{children}</pre>, img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" referrerPolicy="no-referrer" />, a: ({ href, children }) => <a href={href} target={href?.startsWith("/") ? undefined : "_blank"} rel="noreferrer nofollow ugc">{children}</a> }}
    >
      {children}
    </ReactMarkdown>
  );
}
