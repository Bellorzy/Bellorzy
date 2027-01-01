export const when = (d: Date | null) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "");

export function Byline({ name, avatar, team, date, mins }: { name: string; avatar: string | null; team: boolean; date: Date | null; mins: number }) {
  return (
    <div className="x-byline">
      {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : <span className="x-av">{name[0]}</span>}
      <b>{name}</b>
      {team && <span className="x-tag">Team</span>}
      <span>{when(date)}, {mins} min read</span>
    </div>
  );
}
