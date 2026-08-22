import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { CacheService } from "../services/CacheService";

function parseFromTo(query: Record<string, unknown>) {
  const from = (query.from as string) || undefined;
  const to = (query.to as string) || undefined;
  return { from, to };
}

function cacheKey(path: string, req: AuthRequest) {
  const q = req.query;
  const parts = [path];
  if (q.from) parts.push(`from=${q.from}`);
  if (q.to) parts.push(`to=${q.to}`);
  return parts.join("|");
}

export class AdminReportsController {
  static async getDashboard(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const [
        usersTotal,
        guidesTotal,
        placesTotal,
        subscriptionsByPlan,
        activeRevenue,
        signupsLast30Days,
      ] = await Promise.all([
        db("users").count("* as count").first(),
        db("guides").count("* as count").first(),
        db("tourist_places").count("* as count").first(),
        db("subscriptions")
          .select("plan", "status")
          .count("* as count")
          .groupBy("plan", "status"),
        db("subscriptions")
          .where({ status: "active" })
          .sum("price_cve as total")
          .first(),
        db("users")
          .select(db.raw("DATE(created_at) as date"))
          .where("created_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 30 DAY)"))
          .count("* as count")
          .groupBy(db.raw("DATE(created_at)"))
          .orderBy("date", "asc"),
      ]);

      res.status(200).json({
        data: {
          totals: {
            users: usersTotal?.count || 0,
            guides: guidesTotal?.count || 0,
            places: placesTotal?.count || 0,
          },
          subscriptions: subscriptionsByPlan,
          activeRevenueCve: activeRevenue?.total || 0,
          signupsLast30Days,
        },
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório do dashboard:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório",
      });
    }
  }

  static async getRevenue(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("revenue", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const { from, to } = parseFromTo(req.query);
      const now = new Date();

      const [
        currentMetrics,
        monthlyRevenue,
        planDistribution,
        expiringSoon,
        churnData,
      ] = await Promise.all([
        (async () => {
          const totalActive = await db("subscriptions")
            .where({ status: "active" })
            .sum("price_cve as total")
            .first();
          const totalSubs = await db("subscriptions")
            .count("* as count")
            .first();
          const activeSubs = await db("subscriptions")
            .where({ status: "active" })
            .count("* as count")
            .first();
          const expiredSubs = await db("subscriptions")
            .whereIn("status", ["expired", "cancelled"])
            .count("* as count")
            .first();
          const totalRevenue = Number(totalActive?.total || 0);
          const countActive = Number(activeSubs?.count || 0);
          const countExpired = Number(expiredSubs?.count || 0);
          const totalCount = Number(totalSubs?.count || 0);
          const mrr = totalRevenue;
          const arpu = countActive > 0 ? totalRevenue / countActive : 0;
          const churnRate = totalCount > 0 ? (countExpired / totalCount) * 100 : 0;
          return {
            mrrCve: Math.round(mrr),
            activeSubscriptions: countActive,
            totalSubscriptions: totalCount,
            churnedSubscriptions: countExpired,
            churnRatePct: Math.round(churnRate * 10) / 10,
            arpuCve: Math.round(arpu * 10) / 10,
          };
        })(),
        (async () => {
          let query = db("subscriptions")
            .select(
              db.raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
              db.raw("SUM(price_cve) as revenue"),
              db.raw("COUNT(*) as subscriptions")
            )
            .whereNotNull("price_cve");
          if (from) query = query.where("created_at", ">=", from);
          if (!from) query = query.where("created_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 12 MONTH)"));
          if (to) query = query.where("created_at", "<=", to);
          return await query.groupBy(db.raw("DATE_FORMAT(created_at, '%Y-%m')"))
            .orderBy("month", "asc");
        })(),
        (async () => {
          return await db("subscriptions")
            .select("plan")
            .count("* as count")
            .groupBy("plan");
        })(),
        (async () => {
          const sevenDays = new Date(now.getTime() + 7 * 86400000);
          const thirtyDays = new Date(now.getTime() + 30 * 86400000);
          const nearExpiry = await db("subscriptions")
            .select(
              "subscriptions.id",
              "subscriptions.plan",
              "subscriptions.expires_at",
              "subscriptions.price_cve",
              "users.name as user_name",
              "users.email as user_email"
            )
            .leftJoin("users", "users.id", "subscriptions.user_id")
            .where("subscriptions.status", "active")
            .whereNotNull("subscriptions.expires_at")
            .where("subscriptions.expires_at", "<=", thirtyDays.toISOString().slice(0, 19).replace("T", " "))
            .where("subscriptions.expires_at", ">=", now.toISOString().slice(0, 19).replace("T", " "))
            .orderBy("subscriptions.expires_at", "asc");
          return {
            next7Days: nearExpiry.filter(
              (s: any) => new Date(s.expires_at) <= sevenDays
            ),
            next30Days: nearExpiry,
          };
        })(),
        (async () => {
          return await db("subscriptions")
            .select(db.raw("DATE_FORMAT(created_at, '%Y-%m') as month"))
            .select("status")
            .count("* as count")
            .whereNotNull("price_cve")
            .where("created_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 12 MONTH)"))
            .groupBy(db.raw("DATE_FORMAT(created_at, '%Y-%m'), status"))
            .orderBy("month", "asc");
        })(),
      ]);

      const result = {
        currentMetrics,
        monthlyRevenue,
        planDistribution,
        expiringSoon,
        churnData,
      };

      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de receita:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório de receita",
      });
    }
  }

  static async getEngagement(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("engagement", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const { from, to } = parseFromTo(req.query);

      const [dauChart, loginStats, reviewChart, chatStats] = await Promise.all([
        (async () => {
          let query = db("daily_usage")
            .select(db.raw("DATE(usage_date) as date"))
            .countDistinct("user_id as dau")
            .groupBy(db.raw("DATE(usage_date)"))
            .orderBy("date", "asc");
          if (from) query = query.where("usage_date", ">=", from);
          if (!from) query = query.where("usage_date", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 30 DAY)"));
          if (to) query = query.where("usage_date", "<=", to);
          const daily = await query;
          const totalDau = daily.reduce((s: number, d: any) => s + d.dau, 0);
          const avgDau = daily.length > 0 ? Math.round(totalDau / daily.length) : 0;
          return { daily, avgDau, totalUnique: daily.length };
        })(),
        (async () => {
          let query = db("login_attempts")
            .select(db.raw("DATE(attempted_at) as date"))
            .count("* as total")
            .sum(db.raw("CASE WHEN successful = 1 THEN 1 ELSE 0 END as successful"))
            .sum(db.raw("CASE WHEN successful = 0 THEN 1 ELSE 0 END as failed"))
            .groupBy(db.raw("DATE(attempted_at)"))
            .orderBy("date", "asc");
          if (from) query = query.where("attempted_at", ">=", from);
          if (!from) query = query.where("attempted_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 30 DAY)"));
          if (to) query = query.where("attempted_at", "<=", to);
          const timeline = await query;
          const totals = await db("login_attempts")
            .select(
              db.raw("COUNT(*) as total"),
              db.raw("SUM(CASE WHEN successful = 1 THEN 1 ELSE 0 END) as successful"),
              db.raw("SUM(CASE WHEN successful = 0 THEN 1 ELSE 0 END) as failed"),
              db.raw("COUNT(DISTINCT ip_address) as uniqueIps")
            )
            .first();
          return { timeline, totals };
        })(),
        (async () => {
          let query = db("reviews")
            .select(db.raw("DATE(created_at) as date"))
            .count("* as count")
            .avg("rating as avgRating")
            .groupBy(db.raw("DATE(created_at)"))
            .orderBy("date", "asc");
          if (from) query = query.where("created_at", ">=", from);
          if (!from) query = query.where("created_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 30 DAY)"));
          if (to) query = query.where("created_at", "<=", to);
          const timeline = await query;
          const totals = await db("reviews")
            .select(
              db.raw("COUNT(*) as total"),
              db.raw("AVG(rating) as avgRating")
            )
            .first();
          return { timeline, totals };
        })(),
        (async () => {
          let query = db("chat_contacts")
            .countDistinct("user_id as uniqueUsers")
            .count("* as totalContacts")
            .first();
          return await query;
        })(),
      ]);

      const result = { dauChart, loginStats, reviewChart, chatStats };
      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de engajamento:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório de engajamento",
      });
    }
  }

  static async getContent(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("content", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const [placesByIsland, placesByCategory, guideStats, topPlaces, topGuides] =
        await Promise.all([
          db("tourist_places")
            .select("island")
            .count("* as count")
            .avg("rating as avgRating")
            .groupBy("island")
            .orderBy("count", "desc"),
          db("tourist_places")
            .select("category")
            .count("* as count")
            .avg("rating as avgRating")
            .groupBy("category")
            .orderBy("count", "desc"),
          (async () => {
            const byIsland = await db("guides")
              .select("island")
              .count("* as count")
              .avg("rating as avgRating")
              .groupBy("island")
              .orderBy("count", "desc");
            const byAvailability = await db("guides")
              .select("availability")
              .count("* as count")
              .groupBy("availability");
            const verified = await db("guides")
              .select(db.raw("COUNT(*) as total"), db.raw("SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) as verifiedCount"))
              .first();
            return { byIsland, byAvailability, verified };
          })(),
          db("tourist_places")
            .select("name", "island", "category", "likes", "rating", "share_count")
            .orderBy("likes", "desc")
            .limit(10),
          db("guides")
            .select("name", "island", "rating", "review_count", "likes")
            .orderBy("likes", "desc")
            .limit(10),
        ]);

      const result = {
        placesByIsland,
        placesByCategory,
        guideStats,
        topPlaces,
        topGuides,
      };
      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de conteúdo:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório de conteúdo",
      });
    }
  }

  static async getTrends(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("trends", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 86400000);

      const woW = (current: number, previous: number) => {
        if (previous === 0) return null;
        return Math.round(((current - previous) / previous) * 1000) / 10;
      };

      const [
        currentUsers,
        prevUsers,
        currentGuides,
        prevGuides,
        currentPlaces,
        prevPlaces,
        currentRevenue,
        prevRevenue,
      ] = await Promise.all([
        db("users").where("created_at", ">=", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("users").where("created_at", ">=", sixtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).where("created_at", "<", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("guides").where("created_at", ">=", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("guides").where("created_at", ">=", sixtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).where("created_at", "<", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("tourist_places").where("created_at", ">=", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("tourist_places").where("created_at", ">=", sixtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).where("created_at", "<", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).count("* as count").first(),
        db("subscriptions").where({ status: "active" }).where("created_at", ">=", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).sum("price_cve as total").first(),
        db("subscriptions").where({ status: "active" }).where("created_at", ">=", sixtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).where("created_at", "<", thirtyDaysAgo.toISOString().slice(0, 19).replace("T", " ")).sum("price_cve as total").first(),
      ]);

      const toNum = (v: unknown) => Number(v || 0);
      const result = {
        growth: {
          users: {
            current: toNum(currentUsers?.count),
            previous: toNum(prevUsers?.count),
            wowGrowth: woW(toNum(currentUsers?.count), toNum(prevUsers?.count)),
          },
          guides: {
            current: toNum(currentGuides?.count),
            previous: toNum(prevGuides?.count),
            wowGrowth: woW(toNum(currentGuides?.count), toNum(prevGuides?.count)),
          },
          places: {
            current: toNum(currentPlaces?.count),
            previous: toNum(prevPlaces?.count),
            wowGrowth: woW(toNum(currentPlaces?.count), toNum(prevPlaces?.count)),
          },
          revenue: {
            current: toNum(currentRevenue?.total),
            previous: toNum(prevRevenue?.total),
            wowGrowth: woW(toNum(currentRevenue?.total), toNum(prevRevenue?.total)),
          },
        },
      };

      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de tendências:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório de tendências",
      });
    }
  }

  static async getUserSegments(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("user-segments", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const [byPlan, byLanguage, byRole, totals] = await Promise.all([
        (async () => {
          const rows = await db("subscriptions")
            .select("plan")
            .count("* as count")
            .groupBy("plan");
          return rows;
        })(),
        (async () => {
          const rows = await db("user_preferences")
            .select("app_language")
            .count("* as count")
            .groupBy("app_language");
          return rows;
        })(),
        (async () => {
          const rows = await db("users")
            .select("role")
            .count("* as count")
            .groupBy("role");
          return rows;
        })(),
        (async () => {
          const total = await db("users").count("* as total").first();
          const verifiedEmail = await db("users")
            .whereNotNull("email_verified_at")
            .count("* as count")
            .first();
          const verifiedPhone = await db("users")
            .whereNotNull("phone_verified_at")
            .count("* as count")
            .first();
          const blocked = await db("users")
            .whereNotNull("blocked_at")
            .count("* as count")
            .first();
          return {
            total: total?.total || 0,
            verifiedEmail: verifiedEmail?.count || 0,
            verifiedPhone: verifiedPhone?.count || 0,
            blocked: blocked?.count || 0,
          };
        })(),
      ]);

      const result = { byPlan, byLanguage, byRole, totals };
      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar segmentos de usuários:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar segmentos de usuários",
      });
    }
  }

  static async getActivity(req: AuthRequest, res: Response): Promise<void> {
    try {
      const key = cacheKey("activity", req);
      const cached = CacheService.get(key);
      if (cached) {
        res.status(200).json({ data: cached, meta: { generatedAt: new Date().toISOString(), cached: true } });
        return;
      }

      const { from, to } = parseFromTo(req.query);

      const [auditSummary, loginSummary, otpSummary] = await Promise.all([
        (async () => {
          let query = db("admin_audit_logs")
            .select("action")
            .count("* as count")
            .groupBy("action")
            .orderBy("count", "desc")
            .limit(20);
          const byAction = await query;
          let timelineQuery = db("admin_audit_logs")
            .select(db.raw("DATE(created_at) as date"))
            .count("* as count")
            .groupBy(db.raw("DATE(created_at)"))
            .orderBy("date", "asc");
          if (from) timelineQuery = timelineQuery.where("created_at", ">=", from);
          if (!from) timelineQuery = timelineQuery.where("created_at", ">=", db.raw("DATE_SUB(NOW(), INTERVAL 30 DAY)"));
          if (to) timelineQuery = timelineQuery.where("created_at", "<=", to);
          const timeline = await timelineQuery;
          return { byAction, timeline };
        })(),
        (async () => {
          const total = await db("login_attempts")
            .select(
              db.raw("COUNT(*) as total"),
              db.raw("SUM(CASE WHEN successful = 1 THEN 1 ELSE 0 END) as successful"),
              db.raw("SUM(CASE WHEN successful = 0 THEN 1 ELSE 0 END) as failed"),
              db.raw("COUNT(DISTINCT ip_address) as uniqueIps")
            )
            .first();
          return total;
        })(),
        (async () => {
          const sent = await db("otp_codes").count("* as count").first();
          const used = await db("otp_codes").whereNotNull("used_at").count("* as count").first();
          return { sent: sent?.count || 0, used: used?.count || 0 };
        })(),
      ]);

      const result = { auditSummary, loginSummary, otpSummary };
      CacheService.set(key, result);
      res.status(200).json({
        data: result,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (error) {
      console.error("Erro ao gerar relatório de atividade:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao gerar relatório de atividade",
      });
    }
  }
}
