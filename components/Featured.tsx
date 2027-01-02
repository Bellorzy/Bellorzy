import type { Showcase } from "@/lib/showcase";

/** A project shown properly: a real screenshot, what it is built with, who built it and where to try it. */
export default function Featured({ title, repo, s, more }: { title?: string; repo: string | null; s: Showcase; more?: React.ReactNode }) {
  const src = `/assets/projects/${s.image.name}`;
  return (
    <div className="h-featured">
      <a className="h-shot" href={s.live} target="_blank" rel="noreferrer">
        <img src={`${src}-1600.webp`} srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`} sizes="(max-width: 1000px) 92vw, 660px" width={1600} height={900} alt={s.image.alt} loading="lazy" />
      </a>
      <div>
        <p className="h-status">{s.status}</p>
        {title && <h3>{title}</h3>}
        <p>{s.about}</p>
        <dl>
          <div><dt>Built with</dt><dd>{s.stack.join(", ")}</dd></div>
          <div><dt>Contributors</dt><dd>{s.contributors.join(", ")}</dd></div>
          <div><dt>Licence</dt><dd>{s.licence}</dd></div>
        </dl>
        <div className="actions">
          <a className="button" href={s.live} target="_blank" rel="noreferrer">Open the app</a>
          {repo && <a className="button is-line" href={repo} target="_blank" rel="noreferrer">View on GitHub</a>}
        </div>
        {more}
      </div>
    </div>
  );
}
