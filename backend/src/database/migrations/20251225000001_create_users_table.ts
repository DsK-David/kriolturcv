import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("users", (table) => {
    table.increments("id").primary();
    table.string("email", 255).notNullable().unique();
    table.string("phone", 20).nullable().unique();
    table.string("password_hash", 255).notNullable();
    table.string("name", 255).notNullable();
    table.string("avatar_url", 500).nullable();
    table.timestamp("email_verified_at").nullable();
    table.timestamp("phone_verified_at").nullable();
    table.string("expo_push_token", 255).nullable();
    table.timestamps(true, true);

    table.index(["email"]);
    table.index(["phone"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("users");
}
