import Image from "next/image";

/**
 * A letter from the founder, for the Company page. It shows nothing until there is a real one.
 * Fill this in with words he wrote and a photo he approved. Never write it for him.
 */
type Letter = { photo: string; paragraphs: string[]; name: string; role: string; date: string; signature?: string };
const LETTER: Letter | null = null;

export default function FounderLetter({ letter = LETTER }: { letter?: Letter | null }) {
  if (!letter) return null;
  return (
    <section aria-labelledby="letter">
      <div className="wrap split">
        <Image src={letter.photo} alt={`Portrait of ${letter.name}`} width={480} height={600} style={{ width: "100%", height: "auto", borderRadius: 14 }} />
        <div>
          <h2 id="letter">A letter from our founder</h2>
          <div className="x-prose">{letter.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
          {letter.signature && <Image src={letter.signature} alt="" width={180} height={70} />}
          <p className="x-muted">{letter.name}, {letter.role}. {letter.date}</p>
        </div>
      </div>
    </section>
  );
}
