import type { Knex } from "knex";

/**
 * Itineraries ("roteiros"): a trip belongs to one user, has numbered days, and
 * each day holds an ordered list of places. Deleting a user, a trip or a day
 * cascades down; deleting a tourist place removes it from every itinerary.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("trips", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("title", 120).notNullable();
    table.date("start_date").nullable();
    table.timestamps(true, true);

    table.foreign("user_id").references("id").inTable("users").onDelete("CASCADE");
    table.index(["user_id", "updated_at"]);
  });

  await knex.schema.createTable("trip_days", (table) => {
    table.increments("id").primary();
    table.integer("trip_id").unsigned().notNullable();
    table.integer("day_number").unsigned().notNullable();

    table.foreign("trip_id").references("id").inTable("trips").onDelete("CASCADE");
    table.unique(["trip_id", "day_number"]);
  });

  await knex.schema.createTable("trip_stops", (table) => {
    table.increments("id").primary();
    table.integer("trip_day_id").unsigned().notNullable();
    table.integer("place_id").unsigned().notNullable();
    table.integer("position").unsigned().notNullable();
    table.string("note", 500).nullable();
    table.timestamps(true, true);

    table.foreign("trip_day_id").references("id").inTable("trip_days").onDelete("CASCADE");
    table.foreign("place_id").references("id").inTable("tourist_places").onDelete("CASCADE");
    // The same place can't appear twice in one day; it may appear on different days.
    table.unique(["trip_day_id", "place_id"]);
    table.index(["trip_day_id", "position"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("trip_stops");
  await knex.schema.dropTableIfExists("trip_days");
  await knex.schema.dropTableIfExists("trips");
}
