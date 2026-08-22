import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tourist_places", (table) => {
    table.increments("id").primary();
    table.string("name", 255).notNullable();
    table
      .enum("island", [
        "Santiago",
        "Sal",
        "Fogo",
        "Boa Vista",
        "São Vicente",
        "Santo Antão",
        "Maio",
        "Brava",
        "São Nicolau",
      ])
      .notNullable();
    table
      .enum("category", [
        "praia",
        "montanha",
        "historia",
        "cultura",
        "natureza",
      ])
      .notNullable();
    table.decimal("latitude", 10, 7).notNullable();
    table.decimal("longitude", 10, 7).notNullable();
    table.text("description").notNullable();
    table.string("image_url", 500).notNullable();
    table.integer("likes").defaultTo(0);
    table.decimal("rating", 2, 1).defaultTo(0);
    table.string("opening_hours", 100).nullable();
    table.string("entry_price", 50).nullable();
    table.timestamps(true, true);

    table.index(["island"]);
    table.index(["category"]);
    table.index(["rating"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("tourist_places");
}
