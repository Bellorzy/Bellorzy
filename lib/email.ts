import nodemailer from "nodemailer";
import { codeEmail, noticeEmail, OWL } from "@/lib/code-email";
import { checkRateLimit } from "@/lib/rate-limit";
import { site as brand } from "@/lib/site";
/**
 * Notification emails via Resend (https://resend.com) — plain HTTPS, no SDK.
 * Needs RESEND_API_KEY. Without a verified domain, Resend only delivers to the email address
 * the Resend account was created with, so sign up to Resend with NOTIFY_EMAIL.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Resend can only write to anyone once our own domain is verified there and EMAIL_FROM uses it. */
export const visitorEmailReady = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export async function notifyTeam(subject: string, rows: [string, string][], replyTo?: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL || brand.email;
  if (!key) {
    console.info(`[email] RESEND_API_KEY not set — skipped "${subject}"`);
    return false;
  }
  const site = process.env.SITE_URL || "http://localhost:3000";
  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px">
    <h2 style="margin:0 0 12px">${esc(subject)}</h2>
    <table style="border-collapse:collapse;width:100%">${rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
      .join("")}</table>
    <p style="margin-top:20px"><a href="${esc(site)}/portal">Open the team portal</a></p></div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "Bellorzy <onboarding@resend.dev>", to: [to], subject, html, reply_to: replyTo }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.warn("[email] Resend said", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.warn("[email]", (err as Error).message);
    return false;
  }
}

/** Sends a transactional email (e.g. email verification, password reset) to a community user. */
export async function sendUserEmail(
  to: string,
  subject: string,
  heading: string,
  bodyText: string,
  actionLabel: string,
  actionUrl: string,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email] RESEND_API_KEY not set — "${subject}" for ${to}: ${actionUrl}`);
    return false;
  }
  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px;line-height:1.5;color:#0a1230">
    <h2 style="margin:0 0 12px">${esc(heading)}</h2>
    <p style="margin:0 0 20px">${esc(bodyText)}</p>
    <p style="margin:0 0 20px"><a href="${esc(actionUrl)}" style="display:inline-block;padding:12px 22px;border-radius:8px;background:#0a1230;color:#fff;text-decoration:none;font-weight:600">${esc(actionLabel)}</a></p>
    <p style="font-size:13px;color:#4a5478">If you didn't request this, you can safely ignore this email.</p>
  </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "Bellorzy <onboarding@resend.dev>", to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.warn("[email] Resend said", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.warn("[email]", (err as Error).message);
    return false;
  }
}

/** Can Team Portal codes be emailed? True with either the Gmail or the Resend settings. */
export function portalEmailReady(): boolean {
  return Boolean((process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) || process.env.RESEND_API_KEY);
}

/**
 * The 6-digit Team Portal sign-in code.
 * Uses Gmail when GMAIL_USER and GMAIL_APP_PASSWORD are set (until a domain is verified in Resend), otherwise Resend.
 * Gmail only writes to the team, and to visitors about things they made while logged in. Nothing a stranger types into a form can make it write to someone.
 */
export async function sendPortalCode(to: string, name: string, code: string): Promise<boolean> {
  const { subject, html, text } = codeEmail(name, code);
  const sent = await deliver([to], subject, html, text);
  // Codes are secrets: print them only on a developer's own machine.
  if (!sent && process.env.NODE_ENV !== "production") console.info(`\n[portal] Sign-in code for ${to}: ${code}\n`);
  return sent;
}

/**
 * Gmail lets a personal account write to about 500 people a day, and the sign-in codes use the same account.
 * Notices stop at 300, so they can never keep the team from signing in.
 */
const NOTICES_A_DAY = 300;

/** One short email with a button, to everyone listed. */
export async function sendNotice(to: string[], notice: { subject: string; heading: string; body: string; button: string; path: string }): Promise<boolean> {
  if (to.length === 0) return false;
  if (await checkRateLimit("mail:notices", NOTICES_A_DAY, 24 * 60 * 60_000, to.length)) {
    console.warn(`[email] Daily limit for notices reached, so "${notice.subject}" was not sent`);
    return false;
  }
  const { path, ...rest } = notice;
  const { subject, html, text } = noticeEmail({ ...rest, url: `${process.env.SITE_URL || "http://localhost:3000"}${path}` });
  const sent = await deliver(to, subject, html, text);
  if (!sent) console.warn(`[email] Not sent: "${subject}"`);
  return sent;
}

async function deliver(to: string[], subject: string, html: string, text: string): Promise<boolean> {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ""); // Google shows it in groups of four
  const key = process.env.RESEND_API_KEY;
  try {
    if (user && pass) {
      const gmail = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10_000 });
      await gmail.sendMail({ from: { name: "Bellorzy", address: user }, to, subject, html, text,
        attachments: [{ filename: OWL.filename, cid: OWL.cid, contentType: OWL.contentType, content: Buffer.from(OWL.base64, "base64"), contentDisposition: "inline" }],
      });
      return true;
    }
    if (!key) {
      console.warn("[email] No email settings, so nothing was sent");
      return false;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "Bellorzy <onboarding@resend.dev>", to, subject, html, text, attachments: [{ filename: OWL.filename, content: OWL.base64, content_type: OWL.contentType, content_id: OWL.cid }] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.warn("[email] Resend said", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.warn("[email] Not sent:", (err as Error).message);
    return false;
  }
}
