import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.raw(
    "ALTER TABLE otp_codes MODIFY COLUMN type ENUM('login', 'verify_phone', 'verify_email', 'reset_password') NOT NULL"
  );
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(
    "ALTER TABLE otp_codes MODIFY COLUMN type ENUM('login', 'verify_phone', 'verify_email') NOT NULL"
  );
}
