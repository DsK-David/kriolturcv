import { FREE_LIMITS } from "../../middleware/checkSubscription";
import type { SubscriptionRepository } from "./SubscriptionRepository";

const AVAILABLE_PLANS = [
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
    features: ["Tudo do mensal", "Economize 34%", "Acesso antecipado a novas features"],
  },
];

export class GetCurrentPlanUseCase {
  constructor(private readonly repository: SubscriptionRepository) {}

  async execute(userId: number) {
    const subscription = await this.repository.findActiveByUserId(userId);
    const plan = subscription?.plan || "free";
    const isPremium = plan === "premium" || plan === "guide_pro";

    const [routesUsed, favoritesCount, guideContacts] = await Promise.all([
      this.repository.getTodayRoutesUsed(userId),
      this.repository.countFavorites(userId),
      this.repository.countGuideContacts(userId),
    ]);

    return {
      plan,
      isPremium,
      status: subscription?.status || "active",
      expiresAt: subscription?.expires_at || null,
      limits: isPremium
        ? {
            favorites: { current: favoritesCount, max: null },
            routesPerDay: { current: routesUsed, max: null },
            guideContacts: { current: guideContacts, max: null },
          }
        : {
            favorites: { current: favoritesCount, max: FREE_LIMITS.maxFavorites },
            routesPerDay: { current: routesUsed, max: FREE_LIMITS.maxRoutesPerDay },
            guideContacts: { current: guideContacts, max: FREE_LIMITS.maxGuideContacts },
          },
      availablePlans: AVAILABLE_PLANS,
    };
  }
}
