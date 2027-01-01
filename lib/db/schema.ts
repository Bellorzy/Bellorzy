import { sql } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Events: our own workshops and community partnerships, past and upcoming. */
export const events = pgTable("events", {
  id: text("id").primaryKey(), // slug
  title: text("title").notNull(),
  kind: text("kind").notNull().default("own"), // own | partner
  status: text("status").notNull().default("past"), // past | upcoming
  dateLabel: text("date_label").notNull(),
  startsOn: date("starts_on"),
  location: text("location").notNull().default(""),
  format: text("format").notNull().default(""),
  summary: text("summary").notNull().default(""),
  description: text("description").notNull().default(""),
  facts: jsonb("facts").$type<[string, string][]>().notNull().default(sql`'[]'::jsonb`),
  link: text("link"),
  posterUrl: text("poster_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
  // Events sent in by members wait for an admin. Everything an admin adds is approved from the start.
  review: text("review").notNull().default("approved"), // pending | approved | rejected
  reviewNote: text("review_note"),
  submittedById: uuid("submitted_by_id").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** "Host your event with us" requests. */
export const eventRequests = pgTable("event_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  organisation: text("organisation").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  eventType: text("event_type").notNull(),
  preferredDate: text("preferred_date"),
  audience: text("audience"),
  details: text("details").notNull(),
  status: text("status").notNull().default("new"), // new | talking | confirmed | declined
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Public accounts (Google sign-in or email + password) for people who post articles and projects. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  googleSub: text("google_sub").unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  passwordHash: text("password_hash"),
  emailVerified: boolean("email_verified").notNull().default(false),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  banned: boolean("banned").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Single-use, expiring tokens (SHA-256 hashed) for email verification and password reset. */
export const authTokens = pgTable(
  "auth_tokens",
  {
    id: text("id").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    purpose: text("purpose").notNull(), // verify_email | reset_password
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auth_tokens_user_idx").on(t.userId, t.purpose)],
);

/** DB-backed rate limits so brute-force protection survives serverless restarts. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const userSessions = pgTable("user_sessions", {
  id: text("id").primaryKey(), // sha256 of the cookie token
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Projects: our own (CodeOrbit) and ones members submit; submissions need team approval. */
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull().default(""),
  url: text("url"),
  repoUrl: text("repo_url"),
  tags: jsonb("tags").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  official: boolean("official").notNull().default(false),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected | hidden
  reviewNote: text("review_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

/** Articles (Medium-style). Markdown body. Community posts need approval; team posts can publish directly. */
export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    body: text("body").notNull(),
    coverUrl: text("cover_url"),
    tags: jsonb("tags").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    authorAvatar: text("author_avatar"),
    byTeam: boolean("by_team").notNull().default(false),
    teamAuthorId: uuid("team_author_id").references(() => adminUsers.id, { onDelete: "set null" }), // the team member who wrote it
    status: text("status").notNull().default("pending"), // draft | pending | published | rejected | hidden
    reviewNote: text("review_note"),
    readMinutes: integer("read_minutes").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => [index("articles_published_idx").on(t.status, t.publishedAt)],
);

/** Campus ambassador applications. */
export const ambassadorApplications = pgTable("ambassador_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  college: text("college").notNull(),
  city: text("city"),
  year: text("year"),
  why: text("why").notNull(),
  links: text("links"),
  status: text("status").notNull().default("applied"), // applied | interview | onboarding | ambassador | declined
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Merchandise. Prices in paise. */
export const products = pgTable("products", {
  id: text("id").primaryKey(), // slug
  name: text("name").notNull(),
  category: text("category").notNull(), // tshirts | hoodies | accessories | stickers
  pricePaise: integer("price_paise").notNull(),
  description: text("description").notNull().default(""),
  sizes: jsonb("sizes").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  colors: jsonb("colors").$type<{ name: string; hex: string }[]>().notNull().default(sql`'[]'::jsonb`),
  images: jsonb("images").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  stock: integer("stock"), // null = made to order
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OrderItem = { productId: string; name: string; size?: string; color?: string; qty: number; pricePaise: number };
export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: serial("number").notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: jsonb("address").$type<Address>().notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  amountPaise: integer("amount_paise").notNull(),
  status: text("status").notNull().default("created"), // created | paid | failed | shipped | delivered | cancelled
  razorpayOrderId: text("razorpay_order_id").unique(),
  razorpayPaymentId: text("razorpay_payment_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

/** Team portal tasks. */
export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  assigneeId: uuid("assignee_id").references(() => adminUsers.id, { onDelete: "set null" }),
  createdById: uuid("created_by_id").references(() => adminUsers.id, { onDelete: "set null" }),
  dueOn: date("due_on"),
  priority: text("priority").notNull().default("normal"), // low | normal | high
  status: text("status").notNull().default("todo"), // todo | doing | done
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  doneAt: timestamp("done_at", { withTimezone: true }),
});

/** The Foundry (founding team). */
export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  color: text("color").notNull(),
  photo: text("photo"),
  photoPosition: text("photo_position"),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** Headline numbers (community size, workshops run …), editable without a deploy. */
export const siteStats = pgTable("site_stats", {
  key: text("key").primaryKey(),
  value: integer("value").notNull(),
});

/** Core-team applications from the "Build this with us" form. */
export const applications = pgTable("applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  college: text("college"),
  roles: jsonb("roles").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  message: text("message"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Messages from the contact form. */
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  body: text("body").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Team members who can sign in to /portal. role: "admin" manages members; "member" can view and triage. */
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("member"),
  designation: text("designation"), // e.g. "Chief Technology Officer"
  passwordHash: text("password_hash"), // null until the invite is accepted
  inviteTokenHash: text("invite_token_hash"),
  inviteExpiresAt: timestamp("invite_expires_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  totpSecret: text("totp_secret"),
  totpEnabled: boolean("totp_enabled").notNull().default(false),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One live sign-in code per team member. Only a hash is stored; five wrong tries end it. */
export const portalCodes = pgTable("portal_codes", {
  userId: uuid("user_id").primaryKey().references(() => adminUsers.id, { onDelete: "cascade" }),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/** Signed-in sessions. Only a SHA-256 of the cookie token is stored. */
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Everything that happens: new applications/messages, status changes, sign-ins, member changes. */
export const activity = pgTable(
  "activity",
  {
    id: serial("id").primaryKey(),
    type: text("type").notNull(),
    summary: text("summary").notNull(),
    actorId: uuid("actor_id").references(() => adminUsers.id, { onDelete: "set null" }),
    refId: text("ref_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_created_idx").on(t.createdAt)],
);

/** What the team taught the owl on the Company page. With `topic`, it adds ways of asking to an answer in lib/owl/knowledge/answers.ts. Otherwise it is a new answer. */
export const owlLessons = pgTable("owl_lessons", {
  id: serial("id").primaryKey(),
  topic: text("topic"),
  label: text("label").notNull(),
  asks: jsonb("asks").$type<string[]>().notNull(),
  answer: text("answer").notNull().default(""),
  link: text("link"),
  taughtById: uuid("taught_by_id").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Questions visitors chose to send because the owl did not know. Nothing about who asked is kept. */
export const owlQuestions = pgTable("owl_questions", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
