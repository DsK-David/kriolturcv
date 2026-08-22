import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("invoices", (t) => {
    t.increments("id").primary();
    t.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("invoice_number", 50).unique().notNullable();
    t.integer("subscription_id").unsigned().nullable().references("id").inTable("subscriptions").onDelete("SET NULL");
    t.string("plan", 50).nullable();
    t.integer("amount_cve").unsigned().notNullable();
    t.enum("status", ["pending", "paid", "cancelled", "refunded"]).defaultTo("pending");
    t.timestamp("due_date").nullable();
    t.timestamp("paid_at").nullable();
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("invoices");
}
