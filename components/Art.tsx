/**
 * Pictures drawn in code for cards that have no photo. Each one shows what the thing is about: branches for a Git workshop,
 * browser windows for a portfolio workshop, orbits for CodeOrbit. `artFor` picks one from the title.
 */
export type ArtKind = "branches" | "windows" | "origin" | "rings" | "glitch" | "feathers" | "orbit" | "writing" | "pair" | "desks" | "tasks" | "stage";

const AZURE = "#1fa2ff";
const SAPPHIRE = "#2b55ff";
const EMBER = "#ff7a47";
const HAZE = "#b4bee0";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function artFor(text: string, fallback: ArtKind = "stage"): ArtKind {
  const t = text.toLowerCase();
  if (/\bgit\b|github/.test(t)) return "branches";
  if (/portfolio|web|artifact/.test(t)) return "windows";
  if (/glitch/.test(t)) return "glitch";
  if (/raven/.test(t)) return "feathers";
  if (/orbit/.test(t)) return "orbit";
  if (/origin|ideathon/.test(t)) return "origin";
  return fallback;
}

const DRAW: Record<ArtKind, () => React.ReactNode> = {
  branches: () => (
    <g fill="none" strokeWidth="9" strokeLinecap="round">
      <path stroke={HAZE} d="M-20 260H660" />
      <path stroke={AZURE} d="M90 260C170 260 160 130 250 130H430C520 130 500 260 590 260" />
      <path stroke={EMBER} d="M230 260C300 260 290 350 370 350H660" />
      {[[90, 260, HAZE], [590, 260, HAZE], [230, 260, HAZE], [420, 260, HAZE], [250, 130, AZURE], [340, 130, AZURE], [430, 130, AZURE], [370, 350, EMBER], [510, 350, EMBER]].map(([x, y, c]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="19" fill="#0a1230" stroke={c as string} />
      ))}
    </g>
  ),
  windows: () => (
    <g transform="translate(84 40) skewY(-7)">
      {[[210, 40, "#1a2a66", HAZE], [105, 90, "#22388f", AZURE], [0, 140, "#fff", SAPPHIRE]].map(([x, y, bg, ink]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect width="330" height="230" rx="10" fill={bg as string} />
          {[22, 40, 58].map((cx) => <circle key={cx} cx={cx} cy="20" r="5" fill={ink as string} opacity=".6" />)}
          <rect x="22" y="48" width="118" height="118" rx="6" fill={ink as string} />
          <rect x="160" y="50" width="140" height="20" rx="4" fill={ink as string} />
          {[88, 110, 132].map((ly) => <rect key={ly} x="160" y={ly} width={ly === 132 ? 80 : 130} height="9" rx="4" fill={ink as string} opacity=".4" />)}
        </g>
      ))}
    </g>
  ),
  origin: () => (
    <g>
      {range(34).map((i) => {
        const a = (-8 - i * 5) * (Math.PI / 180);
        const long = 330 + ((i * 97) % 260);
        return <line key={i} x1={(320 + 104 * Math.cos(a)).toFixed(1)} y1={(420 + 104 * Math.sin(a)).toFixed(1)} x2={(320 + long * Math.cos(a)).toFixed(1)} y2={(420 + long * Math.sin(a)).toFixed(1)} stroke={i % 4 === 1 ? HAZE : i % 3 ? SAPPHIRE : AZURE} strokeWidth="7" strokeLinecap="round" />;
      })}
      <circle cx="320" cy="420" r="82" fill={EMBER} />
    </g>
  ),
  rings: () => (
    <g fill="none" strokeWidth="40">
      <circle cx="240" cy="200" r="116" stroke={AZURE} />
      <circle cx="400" cy="200" r="116" stroke="#fff" />
      <path d="M320 116A116 116 0 0 1 354 220" stroke={AZURE} />
    </g>
  ),
  glitch: () => (
    <g>
      {range(17).map((i) => {
        const x = 90 + ((i * 71) % 110) - 40;
        const w = 300 + ((i * 53) % 170);
        const y = 28 + i * 21;
        return (
          <g key={i}>
            <rect x={x - 26} y={y} width={w} height="12" fill={EMBER} opacity={i % 3 === 0 ? 1 : 0.25} />
            <rect x={x + 22} y={y} width={w} height="12" fill={AZURE} opacity={i % 2 ? 0.95 : 0.35} />
            <rect x={x} y={y} width={w - 40} height="12" fill={i % 4 ? SAPPHIRE : "#fff"} />
          </g>
        );
      })}
    </g>
  ),
  feathers: () => (
    <g transform="translate(120 420)">
      {range(9).map((i) => (
        <g key={i} transform={`rotate(${4 + i * 10})`}>
          <path d="M0 0C-46 -150 -34 -330 0 -470C34 -330 46 -150 0 0Z" fill={i % 3 === 0 ? AZURE : i % 3 === 1 ? SAPPHIRE : "#1a2a66"} stroke="#0a1230" strokeWidth="5" />
          <path d="M0 -20V-430" stroke="#0a1230" strokeWidth="4" />
        </g>
      ))}
    </g>
  ),
  orbit: () => (
    <g transform="translate(320 200) rotate(-18)" fill="none">
      {[[270, 96, SAPPHIRE], [205, 70, AZURE], [138, 44, HAZE]].map(([rx, ry, c]) => <ellipse key={rx} rx={rx} ry={ry} stroke={c as string} strokeWidth="6" />)}
      <circle r="40" fill="#fff" />
      <circle cx="-236" cy="46" r="17" fill={EMBER} /><circle cx="170" cy="-39" r="14" fill={AZURE} /><circle cx="108" cy="27" r="10" fill="#fff" />
    </g>
  ),
  writing: () => (
    <g>
      {[[70, 430], [118, 500], [166, 370], [214, 470], [262, 210]].map(([y, w], i) => <rect key={y} x="70" y={y} width={w} height="22" rx="4" fill={i === 0 ? "#fff" : i === 4 ? AZURE : "#33467f"} />)}
      <rect x="292" y="240" width="8" height="66" fill={EMBER} />
    </g>
  ),
  pair: () => (
    <g>
      <rect x="150" y="92" width="190" height="130" rx="8" fill={AZURE} /><rect x="300" y="178" width="190" height="130" rx="8" fill={SAPPHIRE} />
      <rect x="300" y="178" width="40" height="44" fill="#fff" />
      <path d="M352 226l18 62 16-24 28-6z" fill="#fff" stroke="#0a1230" strokeWidth="5" strokeLinejoin="round" transform="translate(-60 -70)" />
      <path d="M352 226l18 62 16-24 28-6z" fill={EMBER} stroke="#0a1230" strokeWidth="5" strokeLinejoin="round" transform="translate(100 40)" />
    </g>
  ),
  desks: () => (
    <g>
      {range(4).flatMap((r) => range(6).map((c) => {
        const x = -40 + c * 128 + (r % 2) * 64;
        const y = 30 + r * 96;
        const on = (r * 5 + c * 3) % 7;
        return (
          <g key={`${r}-${c}`} transform={`translate(${x} ${y})`}>
            <rect width="84" height="54" rx="5" fill={on === 0 ? EMBER : on < 3 ? AZURE : on < 5 ? SAPPHIRE : "#26386f"} />
            <path d="M-12 60H96L108 74H-24Z" fill="#46599a" />
          </g>
        );
      }))}
    </g>
  ),
  tasks: () => (
    <g>
      {range(4).map((i) => (
        <g key={i} transform={`translate(80 ${54 + i * 78})`}>
          <rect width="480" height="58" rx="8" fill={i === 1 ? "#fff" : "#1b2a5e"} />
          <circle cx="32" cy="29" r="12" fill="none" stroke={i === 1 ? SAPPHIRE : AZURE} strokeWidth="6" />
          <rect x="62" y="22" width={[230, 270, 190, 250][i]} height="14" rx="4" fill={i === 1 ? "#0a1230" : "#5266a6"} />
          {i === 1 && <rect x="372" y="17" width="86" height="24" rx="12" fill={EMBER} />}
        </g>
      ))}
    </g>
  ),
  stage: () => (
    <g>
      <path d="M150 -20L20 420H330Z" fill={SAPPHIRE} opacity=".55" /><path d="M490 -20L310 420H620Z" fill={AZURE} opacity=".5" /><path d="M320 -20L190 420H450Z" fill="#fff" opacity=".18" />
      {range(15).map((i) => <circle key={i} cx={-6 + i * 47} cy={396 + (i % 2) * 14} r="36" fill="#060b1f" />)}
    </g>
  ),
};

export default function Art({ kind }: { kind: ArtKind }) {
  return (
    <svg className={`art art-${kind}`} viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {DRAW[kind]()}
    </svg>
  );
}
