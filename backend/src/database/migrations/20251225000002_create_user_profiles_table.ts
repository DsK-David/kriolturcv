import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("user_profiles", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable().unique();
    table.integer("places_visited").defaultTo(0);
    table.integer("favorite_count").defaultTo(0);
    table.integer("reviews_count").defaultTo(0);
    table.string("member_since", 50).nullable();
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("user_profiles");
}
