import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("guides", (table) => {
    table.integer("user_id").unsigned().nullable().after("id");
    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.index(["user_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("guides", (table) => {
    table.dropForeign(["user_id"]);
    table.dropIndex(["user_id"]);
    table.dropColumn("user_id");
  });
}
