import type { Knex } from "knex";

// Suporte a rotação + replay detection: um refresh token só pode ser trocado
// uma vez (used_at setado no momento da rotação). Reapresentar um token com
// used_at já setado é reuso — sinal de token roubado/replay.
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("refresh_tokens", (table) => {
    table.timestamp("used_at").nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("refresh_tokens", (table) => {
    table.dropColumn("used_at");
  });
}
