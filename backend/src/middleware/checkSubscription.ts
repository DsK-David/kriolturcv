import { Response, NextFunction } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "./authenticate";

export interface SubscriptionRequest extends AuthRequest {
  subscription?: {
    plan: "free" | "premium" | "guide_pro";
    status: "active" | "expired" | "cancelled";
    expiresAt: Date | null;
  };
}

export const FREE_LIMITS = {
  maxFavorites: 10,
  maxRoutesPerDay: 3,
  maxGuideContacts: 3,
};

/**
 * Carrega a assinatura do usuário no request
 */
export const loadSubscription = async (
  req: SubscriptionRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      req.subscription = { plan: "free", status: "active", expiresAt: null };
      next();
      return;
    }

    const subscription = await db("subscriptions")
      .where({ user_id: userId, status: "active" })
      .where(function () {
        this.whereNull("expires_at").orWhere("expires_at", ">", new Date());
      })
      .orderBy("created_at", "desc")
      .first();

    if (subscription) {
      req.subscription = {
        plan: subscription.plan,
        status: subscription.status,
        expiresAt: subscription.expires_at,
      };
    } else {
      req.subscription = { plan: "free", status: "active", expiresAt: null };
    }

    next();
  } catch (error) {
    console.error("Erro ao carregar assinatura:", error);
    req.subscription = { plan: "free", status: "active", expiresAt: null };
    next();
  }
};

/**
 * Exige plano premium
 */
export const requirePremium = (
  req: SubscriptionRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.subscription || req.subscription.plan === "free") {
    res.status(403).json({
      error: "Plano Premium necessário",
      message: "Esta funcionalidade requer uma assinatura Premium",
      upgrade: true,
      plans: {
        monthly: { price: 490, currency: "CVE" },
        yearly: { price: 3900, currency: "CVE" },
      },
    });
    return;
  }
  next();
};

/**
 * Verifica limite de favoritos para plano free
 */
export const checkFavoritesLimit = async (
  req: SubscriptionRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (req.subscription?.plan !== "free") {
    next();
    return;
  }

  const userId = req.user?.userId;
  if (!userId) {
    next();
    return;
  }

  try {
    const count = await db("favorites")
      .where({ user_id: userId })
      .count("* as total")
      .first();
    const total = Number(count?.total || 0);

    if (total >= FREE_LIMITS.maxFavorites) {
      res.status(403).json({
        error: "Limite de favoritos atingido",
        message: `No plano gratuito você pode ter até ${FREE_LIMITS.maxFavorites} favoritos. Faça upgrade para Premium para favoritos ilimitados.`,
        upgrade: true,
        currentCount: total,
        limit: FREE_LIMITS.maxFavorites,
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Erro ao verificar limite de favoritos:", error);
    next();
  }
};

/**
 * Verifica limite de rotas diárias para plano free
 */
export const checkRoutesLimit = async (
  req: SubscriptionRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (req.subscription?.plan !== "free") {
    next();
    return;
  }

  const userId = req.user?.userId;
  if (!userId) {
    next();
    return;
  }

  try {
    const today = new Date().toISOString().split("T")[0];

    const usage = await db("daily_usage")
      .where({ user_id: userId, usage_date: today })
      .first();

    if (!usage) {
      next();
      return;
    }

    if (usage.routes_used >= FREE_LIMITS.maxRoutesPerDay) {
      res.status(403).json({
        error: "Limite de rotas diárias atingido",
        message: `No plano gratuito você pode criar até ${FREE_LIMITS.maxRoutesPerDay} rotas por dia. Faça upgrade para Premium para rotas ilimitadas.`,
        upgrade: true,
        currentCount: usage.routes_used,
        limit: FREE_LIMITS.maxRoutesPerDay,
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Erro ao verificar limite de rotas:", error);
    next();
  }
};

/**
 * Verifica limite de contactos de guias para plano free
 */
export const checkGuideContactsLimit = async (
  req: SubscriptionRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (req.subscription?.plan !== "free") {
    next();
    return;
  }

  const userId = req.user?.userId;
  const guideId = req.body.guideId || req.params.guideId;

  if (!userId || !guideId) {
    next();
    return;
  }

  try {
    // Se já contactou este guia antes, permite
    const existingContact = await db("chat_contacts")
      .where({ user_id: userId, guide_id: guideId })
      .first();

    if (existingContact) {
      next();
      return;
    }

    // Conta total de guias contactados
    const count = await db("chat_contacts")
      .where({ user_id: userId })
      .count("* as total")
      .first();
    const total = Number(count?.total || 0);

    if (total >= FREE_LIMITS.maxGuideContacts) {
      res.status(403).json({
        error: "Limite de guias atingido",
        message: `No plano gratuito você pode conversar com até ${FREE_LIMITS.maxGuideContacts} guias diferentes. Faça upgrade para Premium para contactar todos os guias.`,
        upgrade: true,
        currentContacts: total,
        limit: FREE_LIMITS.maxGuideContacts,
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Erro ao verificar limite de guias:", error);
    next();
  }
};
