import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261208150210 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "listing" drop constraint if exists "listing_status_check";`);

    this.addSql(`alter table if exists "listing" add constraint "listing_status_check" check("status" in ('draft', 'pending', 'published', 'rejected', 'closed'));`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "listing" drop constraint if exists "listing_status_check";`);

    this.addSql(`alter table if exists "listing" add constraint "listing_status_check" check("status" in ('draft', 'pending', 'published', 'rejected'));`);
  }

}
