import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("guides", (table) => {
    table.increments("id").primary();
    table.string("name", 255).notNullable();
    table.string("avatar", 500).notNullable();
    table.decimal("rating", 2, 1).defaultTo(0);
    table.integer("review_count").defaultTo(0);
    table.string("phone", 20).notNullable();
    table.json("specialties").notNullable();
    table.json("languages").notNullable();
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
    table.string("hourly_rate", 20).notNullable();
    table
      .enum("availability", ["available", "busy", "offline"])
      .defaultTo("available");
    table.boolean("verified").defaultTo(false);
    table.timestamps(true, true);

    table.index(["island"]);
    table.index(["availability"]);
    table.index(["verified"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("guides");
}
