"use server";

import { and, eq, inArray, ne } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import {
  clearPendingTwoFa,
  createSession,
  destroySession,
  getPendingTwoFa,
  requireAdmin,
  requireUser,
  revokeAllAdminSessions,
} from "@/lib/auth";
import { APPLICATION_STATUSES, setApplicationStatus, setMessageHandled, type ApplicationStatus } from "@/lib/data";
import { getDb, schema } from "@/lib/db";
import { sendNotice, sendPortalCode } from "@/lib/email";
import { clientIp } from "@/lib/http";
import { LABELS } from "@/lib/owl/knowledge/topics";
import { tellAdmins, tellMember } from "@/lib/notify";
import { createPortalCode, findTeamMember, finishPortalLogin, usePortalCode } from "@/lib/portal-login";
import { checkRateLimit } from "@/lib/rate-limit";
import { lessonSchema } from "@/lib/validation";
import { generateTotpSecret, verifyTotp } from "@/lib/totp";
import { AMB_STATUSES, ORDER_STATUSES, PRIORITIES, REQUEST_STATUSES, TASK_STATUSES } from "@/lib/statuses";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

const EMAIL_COOKIE = "bz_portal_email";

/**
 * Step 1 of signing in by email. An address that is not on the team list gets a clear error.
 * That lets a stranger check whether an address is on the list, so the limits below also slow that down.
 */
export async function requestCode(fd: FormData) {
  const email = str(fd, "email").toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/portal/login?error=email");
  const ip = clientIp(await headers());
  if ((await checkRateLimit(`portal_code:ip:${ip}`, 20, 15 * 60_000)) || (await checkRateLimit(`portal_code:email:${email}`, 5, 15 * 60_000))) {
    redirect("/portal/login?error=slow");
  }
  // Kept for both outcomes: the code step needs it, and the error step puts it back in the box to correct.
  (await cookies()).set(EMAIL_COOKIE, email, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/portal", maxAge: 600 });
  const user = await findTeamMember(email);
  if (!user) redirect("/portal/login?error=unknown");
  // Sent after the response, so nobody waits for the mail server.
  after(async () => {
    await sendPortalCode(user.email, user.name, await createPortalCode(user.id));
  });
  redirect("/portal/login?step=code");
}

export async function verifyCode(fd: FormData) {
  const jar = await cookies();
  const email = jar.get(EMAIL_COOKIE)?.value;
  if (!email) redirect("/portal/login?error=expired");
  const ip = clientIp(await headers());
  if ((await checkRateLimit(`portal_verify:ip:${ip}`, 30, 15 * 60_000)) || (await checkRateLimit(`portal_verify:email:${email}`, 15, 15 * 60_000))) {
    redirect("/portal/login?error=slow");
  }
  const user = await findTeamMember(email);
  if (!user || !(await usePortalCode(user.id, str(fd, "code").replace(/\s/g, "")))) redirect("/portal/login?step=code&error=code");
  jar.delete({ name: EMAIL_COOKIE, path: "/portal" });
  redirect(await finishPortalLogin(user, "an email code"));
}

export async function verifyTwoFa(fd: FormData) {
  const userId = await getPendingTwoFa();
  if (!userId) redirect("/portal/login?error=state");
  const ip = clientIp(await headers());
  if ((await checkRateLimit(`portal_2fa:ip:${ip}`, 10, 15 * 60_000)) || (await checkRateLimit(`portal_2fa:user:${userId}`, 6, 15 * 60_000))) {
    redirect("/portal/login?step=2fa&error=slow");
  }
  const code = str(fd, "code");
  const db = await getDb();
  const [user] = await db
    .select()
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.id, userId), eq(schema.adminUsers.active, true)))
    .limit(1);
  if (!user || !user.totpEnabled || !user.totpSecret || !verifyTotp(user.totpSecret, code)) {
    redirect("/portal/login?step=2fa&error=code");
  }
  await clearPendingTwoFa();
  await createSession(user.id);
  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, user.id));
  await logActivity("auth.login", `${user.name} signed in with 2FA`, { actorId: user.id });
  redirect("/portal");
}

export async function cancelTwoFa() {
  await clearPendingTwoFa();
  redirect("/portal/login");
}

export async function logout() {
  await clearPendingTwoFa();
  await destroySession();
  redirect("/portal/login");
}

export async function updateApplicationStatus(fd: FormData) {
  const me = await requireAdmin();
  const status = str(fd, "status") as ApplicationStatus;
  if (!APPLICATION_STATUSES.includes(status)) return;
  const row = await setApplicationStatus(str(fd, "id"), status);
  if (row) await logActivity("application.status", `${me.name} marked ${row.name}'s application as ${status}`, { actorId: me.id, refId: str(fd, "id") });
  revalidatePath("/portal", "layout");
}

export async function toggleMessage(fd: FormData) {
  const me = await requireAdmin();
  const handled = str(fd, "handled") === "1";
  const row = await setMessageHandled(str(fd, "id"), handled);
  if (row) await logActivity("message.handled", `${me.name} marked ${row.name}'s message as ${handled ? "handled" : "open"}`, { actorId: me.id, refId: str(fd, "id") });
  revalidatePath("/portal", "layout");
}

export async function addMember(fd: FormData) {
  const me = await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name");
  const role = str(fd, "role") === "admin" ? "admin" : "member";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 2) redirect("/portal/members?error=form");
  if (email === me.email) redirect("/portal/members?error=self");
  const db = await getDb();
  await db
    .insert(schema.adminUsers)
    .values({ email, name, role, active: true })
    .onConflictDoUpdate({ target: schema.adminUsers.email, set: { name, role, active: true } });
  const sent = await sendNotice([email], {
    subject: "You're on the Bellorzy Team Portal", heading: `Welcome to the team, ${name.split(" ")[0]}`,
    body: `${me.name} added you to the Bellorzy Team Portal. Sign in with this email address, using Google or a code we email you.`,
    button: "Open the Team Portal", path: "/portal/login",
  });
  await logActivity("member.invited", `${me.name} added ${name} as ${role}`, { actorId: me.id });
  redirect(`/portal/members?added=${sent ? "sent" : "nomail"}`);
}

export async function deactivateMember(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  if (id === me.id) redirect("/portal/members?error=self");
  const db = await getDb();
  const [row] = await db.update(schema.adminUsers).set({ active: false, inviteTokenHash: null }).where(eq(schema.adminUsers.id, id)).returning({ name: schema.adminUsers.name });
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
  if (row) await logActivity("member.deactivated", `${me.name} removed ${row.name}'s access`, { actorId: me.id });
  revalidatePath("/portal/members");
}

/**
 * For someone who lost their phone. Turns their authenticator off and signs them out everywhere, in case the phone was stolen.
 * They still need their email or Google account to get back in, and they are told, so nobody can do this to them quietly.
 */
export async function resetAuthenticator(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  if (id === me.id) redirect("/portal/members?error=self");
  const db = await getDb();
  const [row] = await db.update(schema.adminUsers).set({ totpSecret: null, totpEnabled: false })
    .where(and(eq(schema.adminUsers.id, id), eq(schema.adminUsers.totpEnabled, true))).returning({ name: schema.adminUsers.name });
  if (row) {
    await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
    await logActivity("auth.2fa", `${me.name} reset ${row.name}'s authenticator`, { actorId: me.id });
    tellMember(id, me.id, {
      subject: "Your authenticator was reset", heading: "Your authenticator was reset",
      body: `${me.name} turned off the authenticator on your Team Portal account and signed you out. Sign in with your email or Google, then set it up again under Your account. If you didn't ask for this, tell another admin now.`,
      button: "Sign in", path: "/portal/login",
    });
  }
  revalidatePath("/portal", "layout");
  redirect(`/portal/members${row ? "?reset=1" : ""}`);
}

export async function startTotpSetup() {
  const me = await requireUser();
  // Turning 2FA off needs the disable form, so an open session alone can't reset it.
  if (me.totpEnabled) redirect("/portal/account");
  const secret = generateTotpSecret();
  const db = await getDb();
  await db.update(schema.adminUsers).set({ totpSecret: secret, totpEnabled: false }).where(eq(schema.adminUsers.id, me.id));
  revalidatePath("/portal/account");
  redirect("/portal/account?setup2fa=1");
}

export async function enableTotp(fd: FormData) {
  const me = await requireUser();
  const code = str(fd, "code");
  const db = await getDb();
  const [row] = await db
    .select({ secret: schema.adminUsers.totpSecret })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.id, me.id))
    .limit(1);
  if (!row?.secret || !verifyTotp(row.secret, code)) {
    redirect("/portal/account?setup2fa=1&error=totp");
  }
  await db.update(schema.adminUsers).set({ totpEnabled: true }).where(eq(schema.adminUsers.id, me.id));
  await revokeAllAdminSessions(me.id);
  await createSession(me.id);
  await logActivity("auth.2fa", `${me.name} enabled 2FA`, { actorId: me.id });
  redirect("/portal/account?ok2fa=1");
}

export async function disableTotp(fd: FormData) {
  const me = await requireUser();
  const db = await getDb();
  const [row] = await db.select({ secret: schema.adminUsers.totpSecret }).from(schema.adminUsers).where(eq(schema.adminUsers.id, me.id)).limit(1);
  if (!row?.secret || !verifyTotp(row.secret, str(fd, "code"))) redirect("/portal/account?error=totp");
  await db.update(schema.adminUsers).set({ totpSecret: null, totpEnabled: false }).where(eq(schema.adminUsers.id, me.id));
  await logActivity("auth.2fa", `${me.name} disabled 2FA`, { actorId: me.id });
  redirect("/portal/account?ok2fa=off");
}

/* ───────────── Team Portal: work ───────────── */
const oneOf = <T extends readonly string[]>(list: T, v: string, fallback: T[number]): T[number] => ((list as readonly string[]).includes(v) ? v : fallback);
const back = (fd: FormData, fallback: string) => { const b = str(fd, "back"); return b.startsWith("/portal") ? b : fallback; };

export async function createTask(fd: FormData) {
  const me = await requireUser();
  const title = str(fd, "title").slice(0, 160);
  if (title.length < 2) redirect(back(fd, "/portal/tasks") + "?error=title");
  // Members plan their own work. Only admins hand tasks to others.
  const assigneeId = (me.role === "admin" && str(fd, "assigneeId")) || me.id;
  const db = await getDb();
  const [t] = await db.insert(schema.tasks).values({
    title, description: str(fd, "description").slice(0, 2000), assigneeId, createdById: me.id,
    dueOn: str(fd, "dueOn") || null, priority: oneOf(PRIORITIES, str(fd, "priority"), "normal"),
  }).returning({ id: schema.tasks.id });
  const [who] = await db.select({ name: schema.adminUsers.name }).from(schema.adminUsers).where(eq(schema.adminUsers.id, assigneeId)).limit(1);
  await logActivity("task.created", `${me.name} assigned "${title}" to ${who?.name ?? "someone"}`, { actorId: me.id, refId: t.id });
  const due = str(fd, "dueOn");
  tellMember(assigneeId, me.id, {
    subject: `New task: ${title}`, heading: title,
    body: `${me.name} gave you this task.${due ? ` It's due on ${new Date(`${due}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" })}.` : ""}${str(fd, "description") ? ` ${str(fd, "description").slice(0, 600)}` : ""}`,
    button: "See your tasks", path: "/portal/tasks",
  });
  revalidatePath("/portal", "layout");
}

export async function setTaskStatus(fd: FormData) {
  const me = await requireUser();
  const status = oneOf(TASK_STATUSES, str(fd, "status"), "todo");
  const db = await getDb();
  const [t] = await db.update(schema.tasks).set({ status, doneAt: status === "done" ? new Date() : null }).where(and(eq(schema.tasks.id, str(fd, "id")), me.role === "admin" ? undefined : eq(schema.tasks.assigneeId, me.id))).returning({ title: schema.tasks.title });
  if (t && status === "done") await logActivity("task.status", `${me.name} finished "${t.title}"`, { actorId: me.id });
  revalidatePath("/portal", "layout");
}

export async function deleteTask(fd: FormData) {
  const me = await requireUser();
  const db = await getDb();
  // Members can delete what they added for themselves, not what an admin gave them.
  const mine = me.role === "admin" ? undefined : and(eq(schema.tasks.assigneeId, me.id), eq(schema.tasks.createdById, me.id));
  await db.delete(schema.tasks).where(and(eq(schema.tasks.id, str(fd, "id")), mine));
  revalidatePath("/portal", "layout");
}

export async function reviewSubmission(fd: FormData) {
  const me = await requireAdmin();
  const kind = oneOf(["article", "project", "event"] as const, str(fd, "kind"), "article");
  const approve = str(fd, "decision") === "approve";
  const note = str(fd, "note").slice(0, 600) || null;
  if (!approve && !note) redirect("/portal/review?error=note");
  const id = str(fd, "id");
  const db = await getDb();
  let done: { title: string } | undefined;
  // Only things still waiting can be decided, so two admins can't overrule each other by accident.
  if (kind === "event") {
    [done] = await db.update(schema.events).set({ review: approve ? "approved" : "rejected", reviewNote: note, published: approve })
      .where(and(eq(schema.events.id, id), eq(schema.events.review, "pending"))).returning({ title: schema.events.title });
  } else if (kind === "article") {
    [done] = await db.update(schema.articles).set({ status: approve ? "published" : "rejected", reviewNote: note, publishedAt: approve ? new Date() : null })
      .where(and(eq(schema.articles.id, id), eq(schema.articles.status, "pending"))).returning({ title: schema.articles.title });
  } else {
    [done] = await db.update(schema.projects).set({ status: approve ? "approved" : "rejected", reviewNote: note, publishedAt: approve ? new Date() : null })
      .where(and(eq(schema.projects.id, id), eq(schema.projects.status, "pending"))).returning({ title: schema.projects.title });
  }
  if (done) await logActivity("review.decision", `${me.name} ${approve ? "approved" : "sent back"} the ${kind === "article" ? "post" : kind} "${done.title}"`, { actorId: me.id });
  revalidatePath("/", "layout");
}

/** Admins publish straight away. A member's post waits for an admin. */
export async function publishTeamArticle(fd: FormData) {
  const me = await requireUser();
  const title = str(fd, "title").slice(0, 120);
  const body = String(fd.get("body") ?? "").trim();
  const editId = str(fd, "id");
  const here = `/portal/write?${editId ? `edit=${editId}&` : ""}error=`;
  if (title.length < 6 || body.length < 300) redirect(`${here}short`);
  const { uniqueSlug, readMinutes } = await import("@/lib/data");
  const db = await getDb();
  const values = {
    title, subtitle: str(fd, "subtitle").slice(0, 200), body, coverUrl: webLink(str(fd, "coverUrl")),
    tags: str(fd, "tags").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 5), readMinutes: readMinutes(body),
  };
  if (me.role === "admin" && editId) {
    // The address and the author's name stay the same, so shared links keep working.
    const [row] = await db.update(schema.articles).set({ ...values, updatedAt: new Date() })
      .where(and(eq(schema.articles.id, editId), inArray(schema.articles.status, ["published", "hidden"]))).returning({ id: schema.articles.id });
    if (row) await logActivity("content.updated", `${me.name} edited the post "${title}"`, { actorId: me.id });
    revalidatePath("/", "layout");
    redirect(`/portal/published${row ? "?done=saved" : ""}`);
  }
  if (me.role === "admin") {
    const slug = await uniqueSlug("articles", title);
    await db.insert(schema.articles).values({ ...values, slug, authorName: me.name, byTeam: true, teamAuthorId: me.id, status: "published", publishedAt: new Date() });
    await logActivity("content.updated", `${me.name} published "${title}"`, { actorId: me.id });
    revalidatePath("/", "layout");
    redirect(`/articles/${slug}`);
  }
  if (await checkRateLimit(`member_submit:${me.id}`, 20, 60 * 60_000)) redirect(`${here}slow`);
  if (editId) {
    const [row] = await db.update(schema.articles).set({ ...values, status: "pending", reviewNote: null, updatedAt: new Date() })
      .where(and(eq(schema.articles.id, editId), eq(schema.articles.teamAuthorId, me.id), inArray(schema.articles.status, ["pending", "rejected"]))).returning({ id: schema.articles.id });
    if (!row) redirect("/portal/write");
  } else {
    await db.insert(schema.articles).values({ ...values, slug: await uniqueSlug("articles", title), authorName: me.name, byTeam: true, teamAuthorId: me.id, status: "pending" });
  }
  await logActivity("article.submitted", `${me.name} sent in the post "${title}"`, { actorId: me.id });
  tellAdmins(me.name, "post", title);
  revalidatePath("/portal", "layout");
  redirect("/portal?sent=1");
}

const PUBLISHED = {
  article: { table: schema.articles, live: "published", word: "post" },
  project: { table: schema.projects, live: "approved", word: "project" },
} as const;

/** Takes a published post or project off the site, or puts it back. */
export async function setShown(fd: FormData) {
  const me = await requireAdmin();
  const { table, live, word } = PUBLISHED[oneOf(["article", "project"] as const, str(fd, "kind"), "article")];
  const show = str(fd, "show") === "1";
  const db = await getDb();
  const [row] = await db.update(table).set({ status: show ? live : "hidden" })
    .where(and(eq(table.id, str(fd, "id")), eq(table.status, show ? "hidden" : live))).returning({ title: table.title });
  if (row) await logActivity("content.updated", `${me.name} ${show ? "put back" : "hid"} the ${word} "${row.title}"`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect(`/portal/published?done=${show ? "shown" : "hidden"}`);
}

export async function deletePublished(fd: FormData) {
  const me = await requireAdmin();
  const { table, live, word } = PUBLISHED[oneOf(["article", "project"] as const, str(fd, "kind"), "article")];
  const db = await getDb();
  const [row] = await db.delete(table).where(and(eq(table.id, str(fd, "id")), inArray(table.status, [live, "hidden"]))).returning({ title: table.title });
  if (row) await logActivity("content.updated", `${me.name} deleted the ${word} "${row.title}"`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/published?done=deleted");
}

export async function saveProject(fd: FormData) {
  const me = await requireAdmin();
  const title = str(fd, "title").slice(0, 120);
  const tagline = str(fd, "tagline").slice(0, 200);
  if (title.length < 2 || tagline.length < 2) redirect("/portal/published?error=project");
  const db = await getDb();
  const [row] = await db.update(schema.projects).set({
    title, tagline, description: str(fd, "description"), url: webLink(str(fd, "url")), repoUrl: webLink(str(fd, "repoUrl")),
    tags: str(fd, "tags").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8),
  }).where(and(eq(schema.projects.id, str(fd, "id")), inArray(schema.projects.status, ["approved", "hidden"]))).returning({ id: schema.projects.id });
  if (row) await logActivity("content.updated", `${me.name} edited the project "${title}"`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/published?done=saved");
}

/** Only ordinary web addresses. */
const webLink = (s: string) => (/^https?:\/\/\S+$/i.test(s) ? s : null);

function eventValues(fd: FormData) {
  const facts = str(fd, "facts").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0]).slice(0, 3).map((p) => [p[0], p[1] ?? ""] as [string, string]);
  return {
    title: str(fd, "title").slice(0, 120), kind: str(fd, "kind") === "partner" ? "partner" : "own", status: str(fd, "status") === "past" ? "past" : "upcoming",
    dateLabel: str(fd, "dateLabel") || "TBA", startsOn: str(fd, "startsOn") || null, location: str(fd, "location"), format: str(fd, "format"),
    summary: str(fd, "summary").slice(0, 200), description: str(fd, "description"), facts, link: webLink(str(fd, "link")), posterUrl: webLink(str(fd, "posterUrl")),
  };
}

export async function saveEvent(fd: FormData) {
  const me = await requireAdmin();
  const { freeEventId } = await import("@/lib/data");
  const values = { ...eventValues(fd), published: fd.get("published") === "on", sortOrder: Number(str(fd, "sortOrder")) || 0 };
  if (values.title.length < 2) redirect("/portal/events?error=title");
  const id = str(fd, "id");
  const db = await getDb();
  if (id) await db.update(schema.events).set(values).where(eq(schema.events.id, id));
  else await db.insert(schema.events).values({ id: await freeEventId(values.title), ...values });
  await logActivity("content.updated", `${me.name} saved the event "${values.title}"`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/events?saved=1");
}

/** A member sends in an event, or fixes one that was sent back. It stays hidden until an admin approves it. */
export async function submitEvent(fd: FormData) {
  const me = await requireUser();
  const { freeEventId } = await import("@/lib/data");
  const values = { ...eventValues(fd), published: false, review: "pending", reviewNote: null };
  const id = str(fd, "id");
  const here = `/portal/events?${id ? `edit=${encodeURIComponent(id)}&` : ""}error=`;
  if (values.title.length < 2) redirect(`${here}title`);
  if (await checkRateLimit(`member_submit:${me.id}`, 20, 60 * 60_000)) redirect(`${here}slow`);
  const db = await getDb();
  if (id) {
    const [row] = await db.update(schema.events).set(values)
      .where(and(eq(schema.events.id, id), eq(schema.events.submittedById, me.id), ne(schema.events.review, "approved"))).returning({ id: schema.events.id });
    if (!row) redirect("/portal/events");
  } else {
    await db.insert(schema.events).values({ id: await freeEventId(values.title), ...values, submittedById: me.id });
  }
  await logActivity("event.submitted", `${me.name} sent in the event "${values.title}"`, { actorId: me.id });
  tellAdmins(me.name, "event", values.title);
  revalidatePath("/portal", "layout");
  redirect("/portal?sent=1");
}

export async function setRequestStatus(fd: FormData) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.eventRequests).set({ status: oneOf(REQUEST_STATUSES, str(fd, "status"), "new") }).where(eq(schema.eventRequests.id, str(fd, "id")));
  revalidatePath("/portal", "layout");
}

export async function setAmbassadorStatus(fd: FormData) {
  const me = await requireAdmin();
  const status = oneOf(AMB_STATUSES, str(fd, "status"), "applied");
  const db = await getDb();
  const [r] = await db.update(schema.ambassadorApplications).set({ status }).where(eq(schema.ambassadorApplications.id, str(fd, "id"))).returning({ name: schema.ambassadorApplications.name });
  if (r) await logActivity("ambassador.status", `${me.name} moved ${r.name} to ${status}`, { actorId: me.id });
  revalidatePath("/portal", "layout");
}

export async function setOrderStatus(fd: FormData) {
  const me = await requireAdmin();
  const status = oneOf(ORDER_STATUSES, str(fd, "status"), "paid");
  const db = await getDb();
  const [o] = await db.update(schema.orders).set({ status }).where(eq(schema.orders.id, str(fd, "id"))).returning({ number: schema.orders.number });
  if (o) await logActivity("order.status", `${me.name} marked order #${o.number} as ${status}`, { actorId: me.id });
  revalidatePath("/portal", "layout");
}

export async function saveProduct(fd: FormData) {
  const me = await requireAdmin();
  const rupees = Number(str(fd, "price"));
  if (!Number.isFinite(rupees) || rupees < 1) redirect("/portal/merch?error=price");
  const stockRaw = str(fd, "stock");
  const db = await getDb();
  const [p] = await db.update(schema.products).set({
    name: str(fd, "name"), pricePaise: Math.round(rupees * 100), stock: stockRaw === "" ? null : Math.max(0, Math.floor(Number(stockRaw))),
    active: fd.get("active") === "on", description: str(fd, "description"),
    sizes: str(fd, "sizes").split(",").map((s) => s.trim()).filter(Boolean),
  }).where(eq(schema.products.id, str(fd, "id"))).returning({ name: schema.products.name });
  if (p) await logActivity("content.updated", `${me.name} updated ${p.name}`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/merch?saved=1");
}

export async function setDesignation(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  const role = str(fd, "role") === "admin" ? "admin" : "member";
  const db = await getDb();
  await db.update(schema.adminUsers).set({ designation: str(fd, "designation").slice(0, 80) || null, role }).where(eq(schema.adminUsers.id, id));
  // Rotate sessions on privilege change so updated permissions take effect immediately.
  await revokeAllAdminSessions(id);
  if (id === me.id) await createSession(me.id);
  await logActivity("content.updated", `${me.name} updated a member's designation`, { actorId: me.id });
  revalidatePath("/portal", "layout");
}

/** Teaches the owl: more ways to ask for an answer it has, or a new answer. The question it came from is then done with. */
export async function teachOwl(fd: FormData) {
  const me = await requireAdmin();
  const parsed = lessonSchema.safeParse({ topic: str(fd, "topic"), label: str(fd, "label"), asks: str(fd, "asks"), answer: str(fd, "answer"), link: str(fd, "link") });
  if (!parsed.success || (parsed.data.topic && !LABELS[parsed.data.topic])) redirect("/portal/owl?error=1");
  const { topic, label, asks, answer, link } = parsed.data;
  const db = await getDb();
  await db.insert(schema.owlLessons).values({ topic: topic || null, label: topic ? LABELS[topic] : label, asks, answer: topic ? "" : answer, link: topic ? null : link || null, taughtById: me.id });
  const from = Number(str(fd, "question"));
  if (Number.isInteger(from) && from > 0) await db.delete(schema.owlQuestions).where(eq(schema.owlQuestions.id, from));
  await logActivity("content.updated", `${me.name} taught the owl about “${topic ? LABELS[topic] : label}”`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/owl?taught=1");
}

export async function forgetLesson(fd: FormData) {
  const me = await requireAdmin();
  const id = Number(str(fd, "id"));
  if (!Number.isInteger(id)) return;
  const db = await getDb();
  const [row] = await db.delete(schema.owlLessons).where(eq(schema.owlLessons.id, id)).returning({ label: schema.owlLessons.label });
  if (row) await logActivity("content.updated", `${me.name} made the owl forget a lesson about “${row.label}”`, { actorId: me.id });
  revalidatePath("/", "layout");
}

export async function dropOwlQuestion(fd: FormData) {
  await requireAdmin();
  const id = Number(str(fd, "id"));
  if (!Number.isInteger(id)) return;
  await (await getDb()).delete(schema.owlQuestions).where(eq(schema.owlQuestions.id, id));
  revalidatePath("/portal", "layout");
}

export async function saveStats(fd: FormData) {
  const me = await requireAdmin();
  const db = await getDb();
  for (const key of ["community", "builders", "workshops", "partnerships"]) {
    const v = Math.max(0, Math.floor(Number(str(fd, key)) || 0));
    await db.insert(schema.siteStats).values({ key, value: v }).onConflictDoUpdate({ target: schema.siteStats.key, set: { value: v } });
  }
  await logActivity("content.updated", `${me.name} updated the site numbers`, { actorId: me.id });
  revalidatePath("/", "layout");
  redirect("/portal/site?saved=1");
}
