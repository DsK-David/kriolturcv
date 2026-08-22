import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("support_tickets", (t) => {
    t.increments("id").primary();
    t.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("subject", 255).notNullable();
    t.text("message").notNullable();
    t.enum("status", ["open", "in_progress", "resolved", "closed"]).defaultTo("open");
    t.index("status", "idx_support_tickets_status");
    t.enum("priority", ["low", "medium", "high", "urgent"]).defaultTo("medium");
    t.integer("assigned_to").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("support_tickets");
}
