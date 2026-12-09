import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261209122157 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "listing" add column if not exists "latitude" real null, add column if not exists "longitude" real null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "listing" drop column if exists "latitude", drop column if exists "longitude";`);
  }

}
