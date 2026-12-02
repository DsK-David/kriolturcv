import { Response } from "express";
import { config } from "../../config";
import { FREE_LIMITS, SubscriptionRequest } from "../../middleware/checkSubscription";
import { GetCurrentPlanUseCase } from "./GetCurrentPlanUseCase";
import { KnexSubscriptionRepository } from "./SubscriptionRepository";
import { TrackGuideContactUseCase } from "./TrackGuideContactUseCase";
import { TrackRouteUsageUseCase } from "./TrackRouteUsageUseCase";
import { InvalidPlanError, UpdatePlanUseCase } from "./UpdatePlanUseCase";

const repository = new KnexSubscriptionRepository();
const getCurrentPlan = new GetCurrentPlanUseCase(repository);
const trackRouteUsage = new TrackRouteUsageUseCase(repository);
const trackGuideContact = new TrackGuideContactUseCase(repository);
const updatePlan = new UpdatePlanUseCase(repository);

export class SubscriptionController {
  static async getCurrentPlan(req: SubscriptionRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }
      const result = await getCurrentPlan.execute(userId);
      res.status(200).json(result);
    } catch (error) {
      console.error("Erro ao buscar plano:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar informações do plano" });
    }
  }

  /** Lista todos os planos disponíveis (público) — dados estáticos, sem repositório envolvido. */
  static async getPlans(_req: SubscriptionRequest, res: Response): Promise<void> {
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
          features: ["Tudo do Premium mensal", "Economize 34%", "Acesso antecipado a novas features"],
          limits: null,
        },
      ],
    });
  }

  static async trackRouteUsage(req: SubscriptionRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }
      await trackRouteUsage.execute(userId);
      res.status(200).json({ message: "Uso registrado" });
    } catch (error) {
      console.error("Erro ao registrar uso:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }

  static async trackGuideContact(req: SubscriptionRequest, res: Response): Promise<void> {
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
      await trackGuideContact.execute({ userId, guideId });
      res.status(200).json({ message: "Contacto registrado" });
    } catch (error) {
      console.error("Erro ao registrar contacto:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }

  /**
   * Atualiza o plano do usuário (mock - sem pagamento real).
   * BLOQUEADO em produção até haver verificação de pagamento real (Stripe/Vinti4).
   * Ver PLANO_MONETIZACAO.md Fase 1 — item "Integração Stripe".
   */
  static async updatePlan(req: SubscriptionRequest, res: Response): Promise<void> {
    if (config.env === "production") {
      res.status(501).json({
        error: "Não implementado",
        message: "A troca de plano ainda não está disponível — aguardando integração de pagamento real.",
      });
      return;
    }

    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const result = await updatePlan.execute({ userId, plan: req.body.plan });
      res.status(200).json({ message: "Plano atualizado com sucesso", ...result });
    } catch (error) {
      if (error instanceof InvalidPlanError) {
        res.status(400).json({ error: "Plano inválido", message: "Os planos válidos são: free, premium, guide_pro" });
        return;
      }
      console.error("Erro ao atualizar plano:", error);
      res.status(500).json({ error: "Erro no servidor" });
    }
  }
}
