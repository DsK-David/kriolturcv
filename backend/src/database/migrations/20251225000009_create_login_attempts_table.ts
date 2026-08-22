import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("login_attempts", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().nullable();
    table.string("email", 255).nullable();
    table.string("ip_address", 45).notNullable();
    table.boolean("successful").defaultTo(false);
    table.timestamp("attempted_at").defaultTo(knex.fn.now());

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");

    table.index(["user_id"]);
    table.index(["ip_address"]);
    table.index(["attempted_at"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("login_attempts");
}
