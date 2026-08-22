import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("login_attempts", (t) => {
    t.index("ip_address", "idx_login_attempts_ip");
    t.index("successful", "idx_login_attempts_successful");
    t.index("attempted_at", "idx_login_attempts_attempted_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("login_attempts", (t) => {
    t.dropIndex("ip_address", "idx_login_attempts_ip");
    t.dropIndex("successful", "idx_login_attempts_successful");
    t.dropIndex("attempted_at", "idx_login_attempts_attempted_at");
  });
}
