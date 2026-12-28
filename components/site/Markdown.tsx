import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders user-written markdown. Raw HTML is ignored and unsafe link protocols are stripped. */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{ a: ({ href, children }) => <a href={href} target={href?.startsWith("/") ? undefined : "_blank"} rel="noreferrer nofollow ugc">{children}</a> }}
    >
      {children}
    </ReactMarkdown>
  );
}
