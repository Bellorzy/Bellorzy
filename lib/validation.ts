import { z } from "zod";

export const ROLES = ["Tech", "Design", "PR & media", "Events", "Strategy", "Chapter lead"] as const;

const name = z.string().trim().min(2, "Please enter your name").max(80);
const email = z.string().trim().toLowerCase().email("Please enter a valid email").max(160);
const optional = (max: number) => z.string().trim().max(max).optional().default("");
const phone = z.string().trim().regex(/^[+\d][\d\s-]{6,18}$/, "Enter a valid phone number");
const httpsUrl = z.string().trim().max(300).refine((v) => !v || /^https?:\/\/[^\s]+\.[^\s]+/.test(v), "Use a full link starting with https://").optional().default("");
const tags = z.string().trim().max(120).optional().default("").transform((s) => Array.from(new Set(s.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))).slice(0, 5));

export const applicationSchema = z.object({
  name, email, college: optional(120),
  roles: z.array(z.enum(ROLES)).max(ROLES.length).default([]),
  message: optional(1500),
  website: z.string().optional(), // honeypot
});

export const messageSchema = z.object({ name, email, body: z.string().trim().min(5, "Please write a little more").max(3000), website: z.string().optional() });

/** Teaching the owl. Each line of `asks` is one way to ask. */
export const lessonSchema = z.object({
  topic: z.string().trim().max(40).default(""),
  label: z.string().trim().max(24).default(""),
  asks: z.string().max(4000).transform((s) => Array.from(new Set(s.split("\n").map((l) => l.trim().slice(0, 140)).filter((l) => l.length > 1))).slice(0, 40)),
  answer: z.string().trim().max(400).default(""),
  link: z.string().trim().max(300).refine((v) => !v || /^\/(?!\/)/.test(v) || /^https:\/\/[^\s]+\.[^\s]+/.test(v)).default(""),
}).refine((l) => l.asks.length > 0 && (l.topic || (l.label.length > 1 && l.answer.length > 1 && l.asks.length > 2)));

export const EVENT_TYPES = ["Workshop", "Hackathon", "Speaker session", "Community partnership", "Other"] as const;
export const eventRequestSchema = z.object({
  organisation: z.string().trim().min(2, "Who is hosting?").max(120),
  name, email, phone: z.string().trim().max(20).optional().default(""),
  eventType: z.enum(EVENT_TYPES),
  preferredDate: optional(60), audience: optional(60),
  details: z.string().trim().min(20, "Tell us a bit more (20+ characters)").max(3000),
  website: z.string().optional(),
});

export const ambassadorSchema = z.object({
  name, email, phone,
  college: z.string().trim().min(3, "Which college?").max(140),
  city: optional(80), year: optional(30),
  why: z.string().trim().min(40, "Tell us a little more (40+ characters)").max(2000),
  links: optional(400),
  website: z.string().optional(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Give it a name").max(80),
  tagline: z.string().trim().min(8, "One line on what it does").max(140),
  description: z.string().trim().min(40, "Describe it in a few sentences (40+ characters)").max(5000),
  url: httpsUrl, repoUrl: httpsUrl, tags,
});

export const articleSchema = z.object({
  title: z.string().trim().min(6, "Title is too short").max(120),
  subtitle: optional(200),
  coverUrl: httpsUrl,
  tags,
  body: z.string().trim().min(300, "Articles need at least ~300 characters").max(60000),
});

export const checkoutSchema = z.object({
  name, email, phone,
  line1: z.string().trim().min(4, "Address line").max(160), line2: optional(160),
  city: z.string().trim().min(2, "Which city?").max(60), state: z.string().trim().min(2, "Which state?").max(60),
  pincode: z.string().trim().regex(/^\d{6}$/, "6-digit PIN code"),
  items: z.array(z.object({ productId: z.string().max(60), size: z.string().max(10).optional(), color: z.string().max(30).optional(), qty: z.number().int().min(1).max(10) })).min(1).max(20),
});

export const fieldErrors = (error: z.ZodError) => {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return out;
};
