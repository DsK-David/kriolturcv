import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("guides", (table) => {
    table.integer("likes").defaultTo(0).after("review_count");
    table.integer("share_count").defaultTo(0).after("likes");
    table.text("bio").nullable().after("avatar");
    table.decimal("latitude", 10, 7).nullable().after("verified");
    table.decimal("longitude", 10, 7).nullable().after("latitude");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("guides", (table) => {
    table.dropColumn("likes");
    table.dropColumn("share_count");
    table.dropColumn("bio");
    table.dropColumn("latitude");
    table.dropColumn("longitude");
  });
}
