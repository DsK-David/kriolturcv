import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("admin_settings", (t) => {
    t.increments("id").primary();
    t.string("key", 255).unique().notNullable();
    t.text("value").nullable();
    t.enum("type", ["string", "boolean", "number", "json"]).defaultTo("string");
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("admin_settings");
}
