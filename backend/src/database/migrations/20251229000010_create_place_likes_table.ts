import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("place_likes", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.integer("place_id").unsigned().notNullable();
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

    // Um usuário só pode curtir um lugar uma vez
    table.unique(["user_id", "place_id"]);
    table.index(["user_id"]);
    table.index(["place_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("place_likes");
}
