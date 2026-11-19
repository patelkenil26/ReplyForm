CREATE TABLE "login_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"chaiauth_event_id" varchar(64) NOT NULL,
	"method" varchar(30) NOT NULL,
	"browser" varchar(100),
	"browser_version" varchar(50),
	"os" varchar(100),
	"device" varchar(20),
	"language" varchar(35),
	"ip" varchar(64),
	"country" varchar(2),
	"region" varchar(100),
	"city" varchar(100),
	"timezone" varchar(64),
	"latitude" double precision,
	"longitude" double precision,
	"is_new_device" boolean DEFAULT false NOT NULL,
	"signed_in_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "login_events_chaiauth_event_id_unique" UNIQUE("chaiauth_event_id")
);
--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "submit_button_text" varchar(60) DEFAULT 'Submit';--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "thank_you_title" varchar(120);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "thank_you_description" varchar(500);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "thank_you_button_text" varchar(60);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "thank_you_button_url" varchar(500);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "auto_redirect_url" varchar(500);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "show_welcome_screen" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "welcome_title" varchar(120);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "welcome_description" varchar(500);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "welcome_button_text" varchar(60) DEFAULT 'Start Form';--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "estimated_time" varchar(30);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "theme_preset" varchar(50) DEFAULT 'citron-neon';--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "custom_bg_color" varchar(255);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "custom_text_color" varchar(50);--> statement-breakpoint
ALTER TABLE "forms" ADD COLUMN IF NOT EXISTS "custom_accent_color" varchar(50);--> statement-breakpoint
ALTER TABLE "login_events" ADD CONSTRAINT "login_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "login_events_user_signed_in_idx" ON "login_events" USING btree ("user_id","signed_in_at");