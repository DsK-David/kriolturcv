import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("subscriptions", (table) => {
    table.increments("id").primary();
    table.integer("user_id").unsigned().notNullable();
    table
      .enum("plan", ["free", "premium", "guide_pro"])
      .notNullable()
      .defaultTo("free");
    table
      .enum("status", ["active", "expired", "cancelled"])
      .notNullable()
      .defaultTo("active");
    table.timestamp("starts_at").notNullable();
    table.timestamp("expires_at").nullable();
    table.string("payment_method", 50).nullable();
    table.string("stripe_subscription_id", 255).nullable();
    table.integer("price_cve").nullable();
    table.timestamps(true, true);

    table
      .foreign("user_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.index(["user_id", "status"]);
    table.index(["expires_at"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("subscriptions");
}
