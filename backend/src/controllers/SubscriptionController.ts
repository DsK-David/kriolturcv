import { Response } from "express";
import { db } from "../database/connection";
import { config } from "../config";
import {
  SubscriptionRequest,
  FREE_LIMITS,
} from "../middleware/checkSubscription";

export class SubscriptionController {
  /**
   * Retorna a assinatura atual do usuário + limites + uso
   */
  static async getCurrentPlan(
    req: SubscriptionRequest,
    res: Response,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const subscription = await db("subscriptions")
        .where({ user_id: userId, status: "active" })
        .where(function () {
          this.whereNull("expires_at").orWhere("expires_at", ">", new Date());
        })
        .orderBy("created_at", "desc")
        .first();

      const plan = subscription?.plan || "free";
      const isPremium = plan === "premium" || plan === "guide_pro";

      const today = new Date().toISOString().split("T")[0];

      const [dailyUsage, favoritesCount, guideContacts] = await Promise.all([
        db("daily_usage").where({ user_id: userId, usage_date: today }).first(),
        db("favorites").where({ user_id: userId }).count("* as total").first(),
        db("chat_contacts")
          .where({ user_id: userId })
          .count("* as total")
          .first(),
      ]);

      res.status(200).json({
        plan,
        isPremium,
        status: subscription?.status || "active",
        expiresAt: subscription?.expires_at || null,
        limits: isPremium
          ? {
              favorites: {
                current: Number(favoritesCount?.total || 0),
                max: null,
              },
              routesPerDay: {
                current: dailyUsage?.routes_used || 0,
                max: null,
              },
              guideContacts: {
                current: Number(guideContacts?.total || 0),
                max: null,
              },
            }
          : {
              favorites: {
                current: Number(favoritesCount?.total || 0),
                max: FREE_LIMITS.maxFavorites,
              },
              routesPerDay: {
                current: dailyUsage?.routes_used || 0,
                max: FREE_LIMITS.maxRoutesPerDay,
              },
              guideContacts: {
                current: Number(guideContacts?.total || 0),
                max: FREE_LIMITS.maxGuideContacts,
              },
            },
        availablePlans: [
          {
            id: "premium_monthly",
            name: "Premium Mensal",
            plan: "premium",
            price: 490,
            currency: "CVE",
            interval: "month",
            features: [
              "Navegação GPS ilimitada",
              "Favoritos ilimitados",
              "Chat com todos os guias",
              "Filtros avançados",
              "Roteiros personalizados",
              "Modo offline",
              "Suporte prioritário",
            ],
          },
          {
            id: "premium_yearly",
            name: "Premium Anual",
            plan: "premium",
            price: 3900,
            currency: "CVE",
            interval: "year",
            savings: "34%",
            features: [
              "Tudo do mensal",
              "Economize 34%",
              "Acesso antecipado a novas features",
            ],
          },
        ],
      });
    } catch (error) {
      console.error("Erro ao buscar plano:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar informações do plano",
      });
    }
  }

  /**
   * Lista todos os planos disponíveis (público)
   */
  static async getPlans(
    _req: SubscriptionRequest,
    res: Response,
  ): Promise<void> {
    res.status(200).json({
      plans: [
        {
          id: "free",
          name: "Grátis",
          price: 0,
          currency: "CVE",
          interval: null,
          features: [
            "Ver todos os lugares turísticos",
            "Até 3 navegações GPS por dia",
            "Até 10 favoritos",
            "Chat com até 3 guias",
            "Filtros básicos (categoria, ilha)",
            "Compartilhamento",
          ],
          limits: FREE_LIMITS,
        },
        {
          id: "premium_monthly",
          name: "Premium",
          price: 490,
          currency: "CVE",
          interval: "month",
          popular: true,
          features: [
            "Navegação GPS ilimitada",
            "Favoritos ilimitados",
            "Chat com todos os guias",
            "Filtros avançados",
            "Roteiros personalizados",
            "Modo offline por ilha",
            "Suporte prioritário",
          ],
          limits: null,
        },
        {
          id: "premium_yearly",
          name: "Premium Anual",
          price: 3900,
          currency: "CVE",
          interval: "year",
          savings: "34%",
          features: [
            "Tudo do Premium mensal",
            "Economize 34%",
            "Acesso antecipado a novas features",
          ],
          limits: null,
        },
      ],
    });
  }

  /**
   * Incrementa uso de rota diária
   */
  static async trackRouteUsage(
    req: SubscriptionRequest,
    res: Response,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const today = new Date().toISOString().split("T")[0];

      await db("daily_usage")
        .insert({
          user_id: userId,
          usage_date: today,
          routes_used: 1,
        })
        .onConflict(["user_id", "usage_date"])
        .merge({
          routes_used: db.raw("routes_used + 1"),
        });

      res.status(200).json({ message: "Uso registrado" });
    } catch (error) {
      console.error("Erro ao registrar uso:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }

  /**
   * Registra contacto com guia
   */
  static async trackGuideContact(
    req: SubscriptionRequest,
    res: Response,
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const guideId = req.body.guideId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      if (!guideId) {
        res.status(400).json({ error: "guideId é obrigatório" });
        return;
      }

      const existing = await db("chat_contacts")
        .where({ user_id: userId, guide_id: guideId })
        .first();

      if (!existing) {
        await db("chat_contacts").insert({
          user_id: userId,
          guide_id: guideId,
          first_contact_at: new Date(),
        });
      }

      res.status(200).json({ message: "Contacto registrado" });
    } catch (error) {
      console.error("Erro ao registrar contacto:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }

  /**
   * Atualiza o plano do usuário (mock - sem pagamento real)
   * BLOQUEADO em produção até haver verificação de pagamento real (Stripe/Vinti4).
   * Ver PLANO_MONETIZACAO.md Fase 1 — item "Integração Stripe".
   */
  static async updatePlan(
    req: SubscriptionRequest,
    res: Response,
  ): Promise<void> {
    if (config.env === "production") {
      res.status(501).json({
        error: "Não implementado",
        message:
          "A troca de plano ainda não está disponível — aguardando integração de pagamento real.",
      });
      return;
    }

    try {
      const userId = req.user?.userId;
      const { plan } = req.body;

      console.log(`🔄 updatePlan: userId=${userId}, plan=${plan}`);

      if (!userId) {
        console.log(`❌ Não autenticado`);
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      if (!plan || !["free", "premium", "guide_pro"].includes(plan)) {
        console.log(`❌ Plano inválido: ${plan}`);
        res.status(400).json({
          error: "Plano inválido",
          message: "Os planos válidos são: free, premium, guide_pro",
        });
        return;
      }

      console.log(`🗑️  Desativando assinaturas anteriores...`);
      // Cancelar a assinatura anterior e criar a nova são uma unidade só —
      // envolvidos numa transação pra não deixar o usuário sem nenhuma
      // assinatura ativa se o insert falhar depois do cancelamento.
      await db.transaction(async (trx) => {
        const cancelResult = await trx("subscriptions")
          .where({ user_id: userId, status: "active" })
          .update({ status: "cancelled", updated_at: new Date() });

        console.log(`✅ ${cancelResult} assinaturas canceladas`);

        // Se não for free, criar nova assinatura
        if (plan !== "free") {
          console.log(`➕ Criando nova assinatura ${plan}...`);
          const now = new Date();
          const expiresAt = new Date();
          expiresAt.setMonth(expiresAt.getMonth() + 1); // Mock: 1 mês

          await trx("subscriptions").insert({
            user_id: userId,
            plan,
            status: "active",
            starts_at: now,
            expires_at: expiresAt,
            created_at: now,
            updated_at: now,
          });
          console.log(`✅ Assinatura criada com sucesso`);
        } else {
          console.log(`ℹ️  Plano free - sem assinatura para criar`);
        }
      });

      console.log(`✅ Plano atualizado para usuário ${userId}: ${plan}`);

      res.status(200).json({
        message: "Plano atualizado com sucesso",
        plan,
        isPremium: plan !== "free",
      });
    } catch (error) {
      console.error("❌ Erro ao atualizar plano:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }
}
