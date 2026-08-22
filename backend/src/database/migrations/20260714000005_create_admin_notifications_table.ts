import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("admin_notifications", (t) => {
    t.increments("id").primary();
    t.integer("admin_user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("type", 100).nullable();
    t.string("title", 255).notNullable();
    t.text("message").nullable();
    t.string("link", 500).nullable();
    t.boolean("read").defaultTo(false);
    t.index("read", "idx_admin_notifications_read");
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("admin_notifications");
}
