import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("guide_favorites", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.integer("guide_id").unsigned().notNullable();
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .foreign("guide_id")
      .references("id")
      .inTable("guides")
      .onDelete("CASCADE");

    // Um usuário só pode favoritar um guia uma vez
    table.unique(["user_id", "guide_id"]);
    table.index(["user_id"]);
    table.index(["guide_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("guide_favorites");
}
