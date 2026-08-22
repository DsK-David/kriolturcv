import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("payments", (t) => {
    t.increments("id").primary();
    t.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.integer("subscription_id").unsigned().nullable().references("id").inTable("subscriptions").onDelete("SET NULL");
    t.integer("invoice_id").unsigned().nullable().references("id").inTable("invoices").onDelete("SET NULL");
    t.integer("amount_cve").unsigned().notNullable();
    t.string("payment_method", 100).nullable();
    t.enum("status", ["pending", "completed", "failed", "refunded"]).defaultTo("pending");
    t.index("status", "idx_payments_status");
    t.string("transaction_id", 255).nullable();
    t.timestamp("paid_at").nullable();
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("payments");
}
