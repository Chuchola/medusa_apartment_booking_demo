import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261208140516 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "listing" ("id" text not null, "status" text check ("status" in ('draft', 'pending', 'published', 'rejected')) not null default 'draft', "property_type" text check ("property_type" in ('cottage', 'aframe', 'glamping', 'barnhouse')) not null, "guests" integer not null default 2, "bedrooms" integer not null default 1, "beds" integer not null default 1, "baths" integer not null default 1, "address_1" text null, "address_2" text null, "city" text null, "province" text null, "postal_code" text null, "amenities" jsonb null, "cleaning_fee" integer null, "booking_mode" text check ("booking_mode" in ('request', 'instant')) not null default 'request', "check_in_time" text not null default '3:00 PM', "check_out_time" text not null default '11:00 AM', "min_nights" integer not null default 2, "cancellation_policy" text check ("cancellation_policy" in ('flexible', 'moderate', 'strict')) not null default 'flexible', "house_rules" text null, "photos" jsonb null, "submitted_at" timestamptz null, "reviewed_at" timestamptz null, "review_note" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "listing_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_listing_deleted_at" ON "listing" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "listing" cascade;`);
  }

}
