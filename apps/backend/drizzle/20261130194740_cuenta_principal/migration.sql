ALTER TABLE "users" ADD COLUMN "is_principal" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "users_principal_unique" ON "users" ("is_principal") WHERE "is_principal";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_principal_admin_active" CHECK (not "is_principal" or ("role" = 'ADMIN' and "status" = 'ACTIVE'));