import { and, eq } from "drizzle-orm";
import { after } from "next/server";
import { getDb, schema } from "./db";
import { sendNotice } from "./email";
import { checkRateLimit } from "./rate-limit";

type Notice = { subject: string; heading: string; body: string; button: string; path: string };

/** Runs after the response, so nobody waits for the mail server. */
function mailAdmins(notice: Notice, allowed?: () => Promise<boolean>) {
  after(async () => {
    if (allowed && !(await allowed())) return;
    const db = await getDb();
    const admins = await db.select({ email: schema.adminUsers.email }).from(schema.adminUsers).where(and(eq(schema.adminUsers.role, "admin"), eq(schema.adminUsers.active, true)));
    await sendNotice(admins.map((a) => a.email), notice);
  });
}

const SENT = {
  post: ["a post", "#articles"],
  project: ["a project", "#projects"],
  event: ["an event", "#events"],
} as const;

/** Someone who is logged in sent something in, and it waits for an admin. */
export function tellAdmins(by: string, kind: keyof typeof SENT, title: string) {
  const [what, place] = SENT[kind];
  mailAdmins({
    subject: `${by} sent in ${what}: ${title}`, heading: title,
    body: `${by} sent in this ${kind}. It goes live once an admin approves it.`,
    button: "Review it", path: `/portal/review${place}`,
  });
}

const FORMS = {
  team: ["applied to join the team", "Team application", "/portal/applications?status=new"],
  ambassador: ["applied to be an ambassador", "Ambassador application", "/portal/ambassadors?status=applied"],
  host: ["wants to host an event with us", "Host request", "/portal/events#requests"],
} as const;

/** Anyone can fill in these forms without logging in. So a bot can't use up the day's emails, only the first 20 a day send one. The rest still show in the portal. */
const FORM_EMAILS_A_DAY = 20;

export function tellAdminsOfForm(form: keyof typeof FORMS, name: string, from?: string) {
  const [did, label, path] = FORMS[form];
  mailAdmins({
    subject: `${label}: ${name}`, heading: name,
    body: `${name}${from ? ` (${from})` : ""} ${did}. Their details are in the portal.`,
    button: "Open it", path,
  }, async () => !(await checkRateLimit("mail:forms", FORM_EMAILS_A_DAY, 24 * 60 * 60_000)));
}

/** Emails one team member about something an admin did. Nobody is emailed about their own clicks. */
export function tellMember(memberId: string, byId: string, notice: Notice) {
  if (memberId === byId) return;
  after(async () => {
    const db = await getDb();
    const [to] = await db.select({ email: schema.adminUsers.email }).from(schema.adminUsers).where(and(eq(schema.adminUsers.id, memberId), eq(schema.adminUsers.active, true))).limit(1);
    if (to) await sendNotice([to.email], notice);
  });
}
