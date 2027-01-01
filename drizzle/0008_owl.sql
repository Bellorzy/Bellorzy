CREATE TABLE IF NOT EXISTS "owl_lessons" (
	"id" serial PRIMARY KEY NOT NULL,
	"topic" text,
	"label" text NOT NULL,
	"asks" jsonb NOT NULL,
	"answer" text DEFAULT '' NOT NULL,
	"link" text,
	"taught_by_id" uuid REFERENCES "public"."admin_users"("id") ON DELETE set null,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "owl_questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"question" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "owl_lessons" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "owl_questions" ENABLE ROW LEVEL SECURITY;
