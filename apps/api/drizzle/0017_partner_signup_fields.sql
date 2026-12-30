ALTER TABLE "waitlist_signups" ADD COLUMN "business_name" text;--> statement-breakpoint
ALTER TABLE "waitlist_signups" ADD COLUMN "trades" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "waitlist_signups" ADD COLUMN "service_radius_km" integer;--> statement-breakpoint
ALTER TABLE "waitlist_signups" ADD COLUMN "gstin" text;