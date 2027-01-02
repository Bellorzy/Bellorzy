/** The last day of an event in India, as 2027-01-12. The label decides when it covers several days ("11 – 13 Jan 2027", "30 Jan – 1 Feb 2027"). */
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
export function lastDay(label: string, startsOn: string | null): string | null {
  const m = /[–—-]\s*(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})/.exec(label);
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return startsOn;
  const end = `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return startsOn && end < startsOn ? startsOn : end;
}
export const todayInIndia = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
/** An event the team forgot to close becomes a past one by itself, the day after it ends. */
export const statusOn = (e: { status: string; dateLabel: string; startsOn: string | null }, today = todayInIndia()): "past" | "upcoming" => {
  if (e.status !== "upcoming") return "past";
  const end = lastDay(e.dateLabel, e.startsOn);
  return end && end < today ? "past" : "upcoming";
};
