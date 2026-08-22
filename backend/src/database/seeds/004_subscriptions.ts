import type { Knex } from "knex";
import bcrypt from "bcryptjs";

export async function seed(knex: Knex): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    console.log(
      "⏭️  Seed de subscriptions pulado em produção (cria conta com senha fraca conhecida)"
    );
    return;
  }

  // Criar usuário premium de teste se não existir
  const existingPremium = await knex("users")
    .where({ email: "premium@krioltur.cv" })
    .first();

  let premiumUserId: number;

  if (!existingPremium) {
    const passwordHash = await bcrypt.hash("Premium123", 12);

    const [id] = await knex("users").insert({
      email: "premium@krioltur.cv",
      password_hash: passwordHash,
      name: "Turista Premium",
      phone: "+238555999888",
      created_at: new Date(),
      updated_at: new Date(),
    });

    premiumUserId = id;

    await knex("user_profiles").insert({
      user_id: premiumUserId,
      places_visited: 8,
      favorite_count: 5,
      reviews_count: 3,
      member_since: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
    });

    await knex("user_preferences").insert({
      user_id: premiumUserId,
      push_notifications: true,
      location_services: true,
      app_language: "pt-BR",
      created_at: new Date(),
      updated_at: new Date(),
    });
  } else {
    premiumUserId = existingPremium.id;
  }

  // Criar assinatura premium
  const existingSub = await knex("subscriptions")
    .where({ user_id: premiumUserId, status: "active" })
    .first();

  if (!existingSub) {
    const now = new Date();
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    await knex("subscriptions").insert({
      user_id: premiumUserId,
      plan: "premium",
      status: "active",
      starts_at: now,
      expires_at: expiresAt,
      payment_method: "test",
      price_cve: 3900,
      created_at: now,
      updated_at: now,
    });
  }

  // Garantir que o usuário free tenha assinatura free
  const freeUser = await knex("users")
    .where({ email: "test@krioltur.cv" })
    .first();

  if (freeUser) {
    const existingFreeSub = await knex("subscriptions")
      .where({ user_id: freeUser.id })
      .first();

    if (!existingFreeSub) {
      await knex("subscriptions").insert({
        user_id: freeUser.id,
        plan: "free",
        status: "active",
        starts_at: new Date(),
        expires_at: null,
        payment_method: null,
        price_cve: 0,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
  }

  console.log("✅ Seeds de subscriptions criados com sucesso");
  console.log("   📧 Usuário Premium: premium@krioltur.cv / Premium123");
  console.log("   📧 Usuário Free: test@krioltur.cv / Password123");
}
