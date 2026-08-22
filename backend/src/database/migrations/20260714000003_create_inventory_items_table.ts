import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("inventory_items", (t) => {
    t.increments("id").primary();
    t.string("name", 255).notNullable();
    t.text("description").nullable();
    t.string("category", 100).nullable();
    t.integer("quantity").unsigned().defaultTo(0);
    t.string("unit", 50).nullable();
    t.integer("unit_price_cve").unsigned().nullable();
    t.enu("status", ["in_stock", "low_stock", "out_of_stock"]).defaultTo("in_stock");
    t.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("inventory_items");
}
