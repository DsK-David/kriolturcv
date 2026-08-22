import type { Knex } from "knex";

// Traceability for research-sourced data — the webpage a place's info/photo
// came from, so entries can be fact-checked or refreshed later.
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.string("source_url", 500).nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.dropColumn("source_url");
  });
}
