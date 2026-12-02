import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.integer("review_count").notNullable().defaultTo(0);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.dropColumn("review_count");
  });
}
