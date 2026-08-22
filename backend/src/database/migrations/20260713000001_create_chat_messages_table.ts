import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("chat_messages", (table) => {
    table.increments("id").primary();
    table.integer("conversation_id").unsigned().notNullable();
    table.integer("sender_id").unsigned().notNullable();
    table.string("sender_type", 20).notNullable().defaultTo("user"); // "user" | "guide"
    table.text("content").notNullable();
    table.string("message_type", 20).notNullable().defaultTo("text"); // "text" | "image" | "location"
    table.boolean("read").notNullable().defaultTo(false);
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());

    table
      .foreign("conversation_id")
      .references("id")
      .inTable("chat_contacts")
      .onDelete("CASCADE");

    table
      .foreign("sender_id")
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table.index(["conversation_id", "created_at"]);
    table.index(["conversation_id", "read"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("chat_messages");
}
