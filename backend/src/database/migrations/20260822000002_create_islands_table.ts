import type { Knex } from "knex";

// `name` matches tourist_places.island / guides.island exactly (same enum
// values) so the two tables can be filtered/joined by island name directly,
// with no separate id-mapping layer between them.
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("islands", (table) => {
    table.increments("id").primary();
    table.string("name", 100).notNullable().unique();
    table.string("main_town", 100).notNullable();
    table.string("photo_url", 500).nullable();
    table.boolean("featured").notNullable().defaultTo(false);
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("islands");
}
