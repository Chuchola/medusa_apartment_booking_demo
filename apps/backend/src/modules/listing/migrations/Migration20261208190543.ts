import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261208190543 extends Migration {

  // The listing's status is now its product's status, which was kept in
  // step with it; "closed" listings already have a draft product
  override async up(): Promise<void> {
    this.addSql(`alter table if exists "listing" drop column if exists "status";`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "listing" add column if not exists "status" text check ("status" in ('draft', 'pending', 'published', 'rejected', 'closed')) not null default 'draft';`);

    // Back from the product's status; a closed listing comes back as a draft
    this.addSql(`update "listing" l set "status" = case p."status" when 'proposed' then 'pending' else p."status" end from "listing_listing_product_product" lp join "product" p on p."id" = lp."product_id" where lp."listing_id" = l."id" and lp."deleted_at" is null;`);
  }

}
