import { NextResponse } from "next/server";
import type { ZodError } from "zod";

const hits = new Map<string, number[]>();

/** Small per-instance rate limit (good enough for forms; use a shared store if traffic grows). */
export function rateLimited(req: Request, key: string, limit = 5, windowMs = 10 * 60_000): boolean {
  return hit(`${key}:${clientIp(req.headers)}`, limit, windowMs);
}

export const clientIp = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

/** Counts one attempt for `id`; true once it exceeds `limit` within `windowMs`. */
export function hit(id: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(id) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(id, recent);
  return recent.length > limit;
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export function invalid(error: ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return json({ ok: false, error: "Please check the form.", fields }, 400);
}
