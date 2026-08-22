import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("admin_roles", (t) => {
    t.increments("id").primary();
    t.string("name", 255).notNullable();
    t.string("slug", 255).notNullable().unique();
    t.text("description").nullable();
    t.json("permissions").nullable();
    t.timestamps(true, true);
  });

  await knex.schema.createTable("admin_role_assignments", (t) => {
    t.increments("id").primary();
    t.integer("user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.integer("role_id").unsigned().notNullable().references("id").inTable("admin_roles").onDelete("CASCADE");
    t.timestamp("created_at").defaultTo(knex.fn.now());
    t.unique(["user_id", "role_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("admin_role_assignments");
  await knex.schema.dropTableIfExists("admin_roles");
}
