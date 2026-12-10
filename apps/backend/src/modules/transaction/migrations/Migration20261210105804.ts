import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261210105804 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "booking" drop constraint if exists "booking_transaction_id_unique";`);
    this.addSql(`create table if not exists "transaction" ("id" text not null, "customer_id" text not null, "provider_id" text not null, "listing_id" text not null, "state" text not null, "version" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "transaction_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_deleted_at" ON "transaction" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_customer_id_listing_id_state" ON "transaction" ("customer_id", "listing_id", "state") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_provider_id_state" ON "transaction" ("provider_id", "state") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_listing_id" ON "transaction" ("listing_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "scheduled_transition" ("id" text not null, "transition" text not null, "run_at" timestamptz not null, "status" text check ("status" in ('scheduled', 'done', 'cancelled', 'failed')) not null default 'scheduled', "attempts" integer not null default 0, "last_error" text null, "transaction_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "scheduled_transition_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_scheduled_transition_transaction_id" ON "scheduled_transition" ("transaction_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_scheduled_transition_deleted_at" ON "scheduled_transition" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_scheduled_transition_status_run_at" ON "scheduled_transition" ("status", "run_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "message" ("id" text not null, "sender_role" text check ("sender_role" in ('customer', 'provider', 'operator', 'system')) not null, "recipient_role" text check ("recipient_role" in ('customer', 'provider', 'operator', 'system')) not null, "type" text check ("type" in ('text', 'system')) not null default 'text', "body" text not null, "read_at" timestamptz null, "transaction_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "message_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_message_transaction_id" ON "message" ("transaction_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_message_deleted_at" ON "message" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_message_transaction_id_created_at" ON "message" ("transaction_id", "created_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "booking" ("id" text not null, "listing_id" text not null, "check_in" date not null, "check_out" date not null, "guests" integer not null, "status" text check ("status" in ('pending', 'accepted', 'declined', 'expired', 'cancelled')) not null default 'pending', "transaction_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "booking_pkey" primary key ("id"), constraint booking_dates_order check (check_out > check_in), constraint booking_guests_positive check (guests > 0));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_booking_transaction_id_unique" ON "booking" ("transaction_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_booking_deleted_at" ON "booking" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_booking_listing_id_check_in" ON "booking" ("listing_id", "check_in") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "transition" ("id" text not null, "from" text null, "to" text not null, "transition" text not null, "actor" text check ("actor" in ('customer', 'provider', 'operator', 'system')) not null, "metadata" jsonb null, "transaction_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "transition_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transition_transaction_id" ON "transition" ("transaction_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transition_deleted_at" ON "transition" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transition_transaction_id_created_at" ON "transition" ("transaction_id", "created_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "scheduled_transition" add constraint "scheduled_transition_transaction_id_foreign" foreign key ("transaction_id") references "transaction" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "message" add constraint "message_transaction_id_foreign" foreign key ("transaction_id") references "transaction" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "booking" add constraint "booking_transaction_id_foreign" foreign key ("transaction_id") references "transaction" ("id") on update cascade on delete cascade;`);

    this.addSql(`alter table if exists "transition" add constraint "transition_transaction_id_foreign" foreign key ("transaction_id") references "transaction" ("id") on update cascade on delete cascade;`);

    // Written by hand (DML has no exclusion constraints): a listing's pending
    // and accepted bookings never share a night. '[)': the check-out day of
    // one guest may be the check-in day of the next. Later db:generate runs
    // do not know about it: check they do not drop it, nor turn check_in and
    // check_out back into timestamptz.
    this.addSql(`CREATE EXTENSION IF NOT EXISTS btree_gist;`);
    this.addSql(`alter table if exists "booking" add constraint "booking_no_overlap" exclude using gist ("listing_id" with =, daterange("check_in", "check_out", '[)') with &&) where ("status" in ('pending', 'accepted') and "deleted_at" is null);`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "booking" drop constraint if exists "booking_no_overlap";`);

    this.addSql(`alter table if exists "scheduled_transition" drop constraint if exists "scheduled_transition_transaction_id_foreign";`);

    this.addSql(`alter table if exists "message" drop constraint if exists "message_transaction_id_foreign";`);

    this.addSql(`alter table if exists "booking" drop constraint if exists "booking_transaction_id_foreign";`);

    this.addSql(`alter table if exists "transition" drop constraint if exists "transition_transaction_id_foreign";`);

    this.addSql(`drop table if exists "transaction" cascade;`);

    this.addSql(`drop table if exists "scheduled_transition" cascade;`);

    this.addSql(`drop table if exists "message" cascade;`);

    this.addSql(`drop table if exists "booking" cascade;`);

    this.addSql(`drop table if exists "transition" cascade;`);
  }

}
