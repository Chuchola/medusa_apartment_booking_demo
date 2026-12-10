import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261210112714 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "transaction" drop constraint if exists "transaction_open_inquiry_unique";`);
    this.addSql(`drop index if exists "IDX_transaction_customer_id_listing_id_state";`);

    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_transaction_open_inquiry_unique" ON "transaction" ("customer_id", "listing_id") WHERE state = 'inquiry' AND deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_customer_id_state" ON "transaction" ("customer_id", "state") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "IDX_transaction_open_inquiry_unique";`);
    this.addSql(`drop index if exists "IDX_transaction_customer_id_state";`);

    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_transaction_customer_id_listing_id_state" ON "transaction" ("customer_id", "listing_id", "state") WHERE deleted_at IS NULL;`);
  }

}
