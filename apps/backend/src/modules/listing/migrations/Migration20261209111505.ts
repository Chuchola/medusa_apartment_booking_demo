import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261209111505 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "availability_exception" ("id" text not null, "start_date" text not null, "end_date" text not null, "type" text check ("type" in ('available', 'unavailable')) not null, "note" text null, "listing_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "availability_exception_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_availability_exception_listing_id" ON "availability_exception" ("listing_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_availability_exception_deleted_at" ON "availability_exception" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_availability_exception_listing_id_start_date" ON "availability_exception" ("listing_id", "start_date") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "availability_exception" add constraint "availability_exception_listing_id_foreign" foreign key ("listing_id") references "listing" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "listing" add column if not exists "hosted_weekdays" jsonb null, add column if not exists "booking_window_months" integer not null default 6, add column if not exists "advance_notice_days" integer not null default 1;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "availability_exception" cascade;`);

    this.addSql(`alter table if exists "listing" drop column if exists "hosted_weekdays", drop column if exists "booking_window_months", drop column if exists "advance_notice_days";`);
  }

}
