/** Bellorzy's own drawings: flat shapes in the owl's colours. Decoration only, so screen readers skip them. */
const INK = "#0a1230", AZURE = "#1fa2ff", BLUE = "#2b55ff", EMBER = "#ff7a47", PALE = "#d6e2fb", WHITE = "#fff";

export type PathArt = "students" | "builders" | "colleges" | "companies";

const PATHS: Record<PathArt, React.ReactNode> = {
  // An open book with a bookmark
  students: <><path d="M48 24C38 15 22 13 8 16v52c14-3 30-1 40 8z" fill={AZURE} /><path d="M48 24c10-9 26-11 40-8v52c-14-3-30-1-40 8z" fill={INK} /><path d="M66 15h12v31l-6-6-6 6z" fill={EMBER} /></>,
  // Blocks, with the last one landing
  builders: <><rect x="8" y="46" width="32" height="32" rx="4" fill={INK} /><rect x="44" y="46" width="32" height="32" rx="4" fill={AZURE} /><rect x="30" y="7" width="32" height="32" rx="4" fill={EMBER} transform="rotate(14 46 23)" /></>,
  // A college front
  colleges: <><path d="M48 8l42 24H6z" fill={INK} /><g fill={AZURE}><rect x="14" y="38" width="12" height="28" /><rect x="33" y="38" width="12" height="28" /><rect x="52" y="38" width="12" height="28" /><rect x="71" y="38" width="12" height="28" /></g><rect x="6" y="70" width="84" height="9" rx="2" fill={INK} /><circle cx="48" cy="23" r="5" fill={EMBER} /></>,
  // A briefcase
  companies: <><path d="M34 24v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" fill="none" stroke={INK} strokeWidth="7" /><rect x="8" y="23" width="80" height="56" rx="8" fill={AZURE} /><path d="M8 31a8 8 0 0 1 8-8h64a8 8 0 0 1 8 8v16H8z" fill={INK} /><rect x="41" y="40" width="14" height="15" rx="3" fill={EMBER} /></>,
};

export function PathIcon({ kind }: { kind: PathArt }) {
  return <svg className="h-path-art" viewBox="0 0 96 86" width="67" height="60" aria-hidden="true">{PATHS[kind]}</svg>;
}

/** Someone teaching at a screen, seen from the back row. */
export function WorkshopArt() {
  const heads = [[92, 292, BLUE], [206, 304, INK], [320, 290, AZURE], [434, 304, INK], [548, 292, BLUE]] as const;
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      <rect x="150" y="38" width="340" height="196" rx="14" fill={INK} />
      <g strokeWidth="7" fill="none" strokeLinecap="round"><path d="M190 146h190" stroke="#5a6aa3" /><path d="M224 146c26 0 22-44 48-44h58c26 0 24 44 50 44" stroke={AZURE} /></g>
      {[[190, 146], [272, 102], [330, 102], [380, 146]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="11" fill={INK} stroke={y === 102 ? AZURE : "#9fb0e6"} strokeWidth="6" />)}
      <rect x="190" y="184" width="96" height="9" rx="4" fill="#5a6aa3" /><rect x="296" y="184" width="54" height="9" rx="4" fill="#5a6aa3" />
      <circle cx="446" cy="150" r="24" fill={EMBER} /><path d="M404 234v-14a42 42 0 0 1 84 0v14z" fill={EMBER} /><path d="M420 202l-44-40" stroke={EMBER} strokeWidth="13" strokeLinecap="round" />
      {heads.map(([x, y, c]) => <g key={x} fill={c}><circle cx={x} cy={y - 4} r="25" /><path d={`M${x - 46} 360v-2a46 46 0 0 1 92 0v2z`} transform={`translate(0 ${y - 288})`} /></g>)}
    </svg>
  );
}

/** Teams leaving a community and arriving at an event. */
export function PartnershipArt() {
  const crowd = Array.from({ length: 37 }, (_, i) => { const a = i * 2.39996, d = 14.6 * Math.sqrt(i + 0.4); return [(132 + Math.cos(a) * d).toFixed(1), (180 + Math.sin(a) * d).toFixed(1), i % 9 === 4 ? EMBER : i % 3 === 0 ? AZURE : INK] as const; });
  const roads = ["M232 146C300 96 350 92 424 128", "M242 182H418", "M232 216c68 50 118 54 192 18"];
  const teams = [[318, 100], [340, 182], [318, 262]];
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      {crowd.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="8.6" fill={c} />)}
      {roads.map((d) => <path key={d} d={d} fill="none" stroke="#f3c3ad" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 13" />)}
      {teams.map(([x, y], i) => <g key={y} fill={[AZURE, EMBER, BLUE][i]}><circle cx={x - 13} cy={y + 7} r="10" /><circle cx={x + 13} cy={y + 7} r="10" /><circle cx={x} cy={y - 13} r="10" /></g>)}
      <path d="M436 296V178a80 80 0 0 1 160 0v118z" fill={INK} /><path d="M474 296V184a42 42 0 0 1 84 0v112z" fill={WHITE} />
      <path d="M516 98V40" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path d="M516 40l54 17-54 17z" fill={EMBER} />
      <rect x="416" y="296" width="200" height="10" rx="5" fill={INK} />
    </svg>
  );
}

/** Code in an editor, with other people's pieces being joined to it. */
export function BuildArt() {
  const code = [[112, 118, 96, AZURE], [218, 118, 58, "#5a6aa3"], [140, 148, 132, "#5a6aa3"], [140, 178, 62, EMBER], [212, 178, 88, "#5a6aa3"], [140, 208, 108, "#5a6aa3"], [112, 238, 74, AZURE]] as const;
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      <rect x="78" y="48" width="286" height="238" rx="14" fill={INK} />
      {[104, 124, 144].map((x, i) => <circle key={x} cx={x} cy="76" r="6" fill={[EMBER, AZURE, "#5a6aa3"][i]} />)}
      {code.map(([x, y, w, c]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height="10" rx="5" fill={c} />)}
      <g fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round"><path d="M364 167H450" /><path d="M392 167c30 0 16-79 58-79" /><path d="M392 167c30 0 16 79 58 79" /></g>
      <rect x="450" y="50" width="76" height="76" rx="14" fill={BLUE} /><rect x="450" y="129" width="76" height="76" rx="14" fill={AZURE} /><rect x="462" y="216" width="76" height="76" rx="14" fill={EMBER} transform="rotate(9 500 254)" />
      <g fill="none" stroke={WHITE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M480 74l-13 14 13 14M496 74l13 14-13 14" /><path d="M474 167h28M488 153v28" /><path d="M485 254l11 11 20-23" /></g>
      <rect x="46" y="296" width="350" height="10" rx="5" fill={INK} />
    </svg>
  );
}

/** The cover for an article that has none: a page, and a pen made from the owl's wing. */
export function ArticleArt() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1600" height="900" fill="#eaf0fd" />
      <rect x="440" y="130" width="620" height="860" rx="28" fill={WHITE} />
      <rect x="510" y="214" width="380" height="54" rx="14" fill={INK} />
      {[330, 384, 438, 492].map((y, i) => <rect key={y} x="510" y={y} width={[480, 440, 470, 300][i]} height="22" rx="11" fill={PALE} />)}
      <rect x="510" y="580" width="230" height="22" rx="11" fill={EMBER} />
      <path d="M752 604C770 420 880 250 1190 150c14 210-90 400-330 420z" fill={AZURE} /><path d="M752 604C800 480 900 360 1040 270" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
    </svg>
  );
}

/** Someone speaking, and the people listening. */
export function SpeakerArt() {
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      <circle cx="168" cy="112" r="38" fill={EMBER} /><path d="M102 262v-28a66 66 0 0 1 132 0v28z" fill={EMBER} />
      <rect x="92" y="212" width="152" height="94" rx="10" fill={INK} /><path d="M206 212l20-34" stroke={INK} strokeWidth="7" strokeLinecap="round" /><circle cx="230" cy="170" r="11" fill={INK} />
      <g fill="none" strokeWidth="9" strokeLinecap="round"><path d="M268 138a52 52 0 0 1 0 64" stroke={AZURE} /><path d="M298 116a88 88 0 0 1 0 108" stroke={BLUE} /><path d="M328 96a122 122 0 0 1 0 148" stroke={INK} /></g>
      {[[424, 150, AZURE], [512, 150, INK], [600, 150, BLUE], [380, 244, INK], [468, 244, BLUE], [556, 244, AZURE]].map(([x, y, c]) => <g key={`${x}${y}`} fill={c as string}><circle cx={x as number} cy={(y as number) - 24} r="20" /><path d={`M${(x as number) - 34} ${(y as number) + 40}v-6a34 34 0 0 1 68 0v6z`} /></g>)}
      <rect x="46" y="306" width="560" height="10" rx="5" fill={INK} />
    </svg>
  );
}

/** Two people over one screen, with a note and a tick on the work. */
export function MentorArt() {
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true">
      <rect x="196" y="58" width="248" height="164" rx="14" fill={INK} /><path d="M292 222h56l10 44h-76z" fill={INK} />
      <rect x="224" y="90" width="104" height="10" rx="5" fill={AZURE} /><rect x="224" y="116" width="74" height="10" rx="5" fill="#5a6aa3" /><rect x="224" y="142" width="92" height="10" rx="5" fill="#5a6aa3" /><rect x="224" y="168" width="58" height="10" rx="5" fill={EMBER} />
      <circle cx="386" cy="134" r="34" fill={AZURE} /><path d="M370 135l12 12 21-25" fill="none" stroke={WHITE} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={BLUE}><circle cx="118" cy="184" r="32" /><path d="M62 306v-22a56 56 0 0 1 112 0v22z" /></g><g fill={EMBER}><circle cx="522" cy="184" r="32" /><path d="M466 306v-22a56 56 0 0 1 112 0v22z" /></g>
      <path d="M478 66h92a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10h-44l-16 18v-18h-32a10 10 0 0 1-10-10V76a10 10 0 0 1 10-10z" fill={WHITE} /><path d="M492 88h64M492 106h38" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <rect x="36" y="306" width="568" height="10" rx="5" fill={INK} />
    </svg>
  );
}
export const SERVICE_ART = { workshop: WorkshopArt, partnership: PartnershipArt, speaker: SpeakerArt, mentor: MentorArt };
