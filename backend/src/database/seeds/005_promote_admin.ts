import type { Knex } from "knex";

// Promove a conta admin inicial do backoffice. Idempotente e seguro em
// qualquer ambiente: não cria nada, só atualiza `role` se a conta já
// existir (ex: antes do usuário se cadastrar no app, não faz nada).
const ADMIN_EMAIL = "david.veiga@ideiacv.com";

export async function seed(knex: Knex): Promise<void> {
  const updated = await knex("users")
    .where({ email: ADMIN_EMAIL })
    .update({ role: "admin" });

  if (updated > 0) {
    console.log(`✅ Conta promovida a admin: ${ADMIN_EMAIL}`);
  } else {
    console.log(
      `⏭️  Conta ${ADMIN_EMAIL} ainda não existe — rode este seed de novo depois de criar a conta no app`
    );
  }
}
