import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("integrations", (t) => {
    t.increments("id").primary();
    t.string("name", 255).notNullable();
    t.string("provider", 100).notNullable();
    t.text("api_key_encrypted").nullable();
    t.string("webhook_url", 500).nullable();
    t.boolean("enabled").defaultTo(true);
    t.timestamp("last_sync_at").nullable();
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("integrations");
}
