import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("daily_usage", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.date("usage_date").notNullable();
    table.integer("routes_used").defaultTo(0);
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.unique(["user_id", "usage_date"]);
  });

  await knex.schema.createTable("chat_contacts", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.integer("guide_id").unsigned().notNullable();
    table.timestamp("first_contact_at").notNullable();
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

    table.unique(["user_id", "guide_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("chat_contacts");
  await knex.schema.dropTableIfExists("daily_usage");
}
