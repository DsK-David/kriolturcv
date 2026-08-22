import type { Knex } from "knex";

/**
 * A constraint unique original em `phone` era só na coluna, sem considerar
 * `phone_country_code` — dois usuários de países diferentes com o mesmo
 * número local nunca conseguiam se cadastrar. Torna a unique composta.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("users", (table) => {
    table.dropUnique(["phone"]);
    table.unique(["phone", "phone_country_code"], {
      indexName: "users_phone_country_code_unique",
    });
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("users", (table) => {
    table.dropUnique(["phone", "phone_country_code"], "users_phone_country_code_unique");
    table.unique(["phone"]);
  });
}
