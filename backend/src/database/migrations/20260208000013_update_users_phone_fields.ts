import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("users", (table) => {
    // Adicionar campo para código do país/DDD
    table.string("phone_country_code", 10).nullable();
    
    // Renomear phone para phone_number (mantendo dados existentes)
    // Nota: Em SQLite precisamos fazer de forma diferente
  });

  // Migrar dados existentes (extrair código do país se começar com +)
  const users = await knex("users").whereNotNull("phone");
  
  for (const user of users) {
    if (user.phone) {
      // Se começar com +, extrair código do país
      const phoneStr = user.phone.toString().replace(/\D/g, "");
      
      let countryCode = null;
      let phoneNumber = phoneStr;
      
      // Detectar código do país
      if (phoneStr.startsWith("238")) {
        // Cabo Verde
        countryCode = "+238";
        phoneNumber = phoneStr.substring(3);
      } else if (phoneStr.startsWith("55")) {
        // Brasil
        countryCode = "+55";
        phoneNumber = phoneStr.substring(2);
      } else if (phoneStr.startsWith("351")) {
        // Portugal
        countryCode = "+351";
        phoneNumber = phoneStr.substring(3);
      }
      
      await knex("users")
        .where("id", user.id)
        .update({
          phone_country_code: countryCode,
          phone: phoneNumber,
        });
    }
  }
}

export async function down(knex: Knex): Promise<void> {
  // Reverter: combinar phone_country_code com phone
  const users = await knex("users")
    .whereNotNull("phone")
    .orWhereNotNull("phone_country_code");
  
  for (const user of users) {
    if (user.phone_country_code && user.phone) {
      const fullPhone = user.phone_country_code.replace("+", "") + user.phone;
      await knex("users")
        .where("id", user.id)
        .update({ phone: fullPhone });
    }
  }

  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("phone_country_code");
  });
}
