import { owl } from "./owl-paths";

/**
 * Bellorzy's full stop: the beak from our owl, in place of the dot.
 * Use it once on a page, to end the sentence that matters most. Pass the last word, so the two never split across lines.
 */
export default function Beak({ after }: { after: string }) {
  return (
    <span className="beak-end">{after}<svg className="beak" viewBox="308.5 229.4 26.9 42.9" aria-hidden="true"><path fillRule="evenodd" d={owl.beak} /></svg></span>
  );
}
