import { site as brand } from "@/lib/site";
/**
 * Notification emails via Resend (https://resend.com) — plain HTTPS, no SDK.
 * Needs RESEND_API_KEY. Without a verified domain, Resend only delivers to the email address
 * the Resend account was created with, so sign up to Resend with NOTIFY_EMAIL.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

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
