import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Adicionar coluna share_count na tabela tourist_places
  await knex.schema.alterTable("tourist_places", (table) => {
    table.integer("share_count").defaultTo(0).after("likes");
  });

  // Criar tabela de shares
  await knex.schema.createTable("shares", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().nullable(); // Nullable para permitir shares de guests
    table.integer("place_id").unsigned().notNullable();
    table
      .enum("share_type", [
        "whatsapp",
        "facebook",
        "instagram",
        "twitter",
        "link",
        "other",
      ])
      .notNullable();
    table.string("platform_info", 100).nullable(); // Informações adicionais da plataforma
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table
      .foreign("place_id")
      .references("id")
      .inTable("tourist_places")
      .onDelete("CASCADE");

    table.index(["place_id"]);
    table.index(["user_id"]);
    table.index(["share_type"]);
    table.index(["created_at"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("shares");
  await knex.schema.alterTable("tourist_places", (table) => {
    table.dropColumn("share_count");
  });
}
