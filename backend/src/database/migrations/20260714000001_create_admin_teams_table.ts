import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("admin_teams", (t) => {
    t.increments("id").primary();
    t.string("name", 255).notNullable();
    t.text("description").nullable();
    t.integer("leader_id").unsigned().nullable().references("id").inTable("users").onDelete("SET NULL");
    t.timestamps(true, true);
  });

  await knex.schema.createTable("admin_team_members", (t) => {
    t.increments("id").primary();
    t.integer("team_id").unsigned().notNullable().references("id").inTable("admin_teams").onDelete("CASCADE");
    t.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.enu("role", ["member", "lead"]).defaultTo("member");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.unique(["team_id", "user_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("admin_team_members");
  await knex.schema.dropTableIfExists("admin_teams");
}
