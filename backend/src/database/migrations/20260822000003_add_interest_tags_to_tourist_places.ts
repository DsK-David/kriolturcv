import type { Knex } from "knex";

// JSON array of kriolturcv interest ids: 'family-roots' | 'kite-surf' |
// 'trails' | 'morna-food' | 'diving'. Nullable — backfilled from `category`
// via a seed (see 20260822000006_backfill_interest_tags.ts), then editable
// by hand per place going forward.
export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.json("interest_tags").nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("tourist_places", (table) => {
    table.dropColumn("interest_tags");
  });
}
