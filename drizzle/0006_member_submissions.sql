ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "review" text DEFAULT 'approved' NOT NULL;
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "review_note" text;
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "submitted_by_id" uuid REFERENCES "public"."admin_users"("id") ON DELETE set null;
--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "team_author_id" uuid REFERENCES "public"."admin_users"("id") ON DELETE set null;
