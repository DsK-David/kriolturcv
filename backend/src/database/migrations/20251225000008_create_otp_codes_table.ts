import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("otp_codes", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table.string("code", 6).notNullable();
    table.enum("type", ["login", "verify_phone", "verify_email"]).notNullable();
    table.timestamp("expires_at").notNullable();
    table.timestamp("used_at").nullable();
    table.integer("attempts").defaultTo(0);
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.index(["user_id", "type"]);
    table.index(["expires_at"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("otp_codes");
}
