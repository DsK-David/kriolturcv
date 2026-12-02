import type { Knex } from "knex";

// Without this, a user could submit unlimited reviews for the same place,
// each one skewing tourist_places.rating further. One review per user per
// place — resubmitting is an edit (see ReviewsController), not a new row.
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("reviews", (table) => {
    table.unique(["user_id", "place_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("reviews", (table) => {
    table.dropUnique(["user_id", "place_id"]);
  });
}
