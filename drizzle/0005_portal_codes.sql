CREATE TABLE IF NOT EXISTS "portal_codes" (
	"user_id" uuid PRIMARY KEY NOT NULL REFERENCES "public"."admin_users"("id") ON DELETE cascade,
	"code_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "portal_codes" ENABLE ROW LEVEL SECURITY;
