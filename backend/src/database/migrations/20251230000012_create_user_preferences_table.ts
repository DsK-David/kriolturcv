import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("user_preferences", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable().unique();

    // Preferências de notificações
    table.boolean("push_notifications").defaultTo(true);
    table.boolean("location_services").defaultTo(true);

    // Preferência de idioma
    table
      .enum("app_language", ["pt-BR", "en", "es"])
      .defaultTo("pt-BR")
      .notNullable();

    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.index("user_id");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("user_preferences");
}
