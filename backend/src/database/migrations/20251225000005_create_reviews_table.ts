import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("reviews", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.integer("place_id").unsigned().nullable();
    table.integer("guide_id").unsigned().nullable();
    table.decimal("rating", 2, 1).notNullable();
    table.text("comment").notNullable();
    table.json("photos").nullable();
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .foreign("place_id")
      .references("id")
      .inTable("tourist_places")
      .onDelete("CASCADE");
    table
      .foreign("guide_id")
      .references("id")
      .inTable("guides")
      .onDelete("CASCADE");

    table.index(["user_id"]);
    table.index(["place_id"]);
    table.index(["guide_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("reviews");
}
