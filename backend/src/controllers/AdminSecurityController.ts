import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

const MAX_PAGE_LIMIT = 100;

export class AdminSecurityController {
  static async loginAttempts(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { search, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("login_attempts as la")
        .leftJoin("users as u", "u.id", "la.user_id")
        .select(
          "la.id",
          "la.email",
          "la.ip_address as ip",
          "la.successful as success",
          "la.attempted_at as created_at",
          "u.name as user_name",
          "u.email as user_email"
        )
        .orderBy("la.attempted_at", "desc");

      if (search) {
        query = query.where((builder) => {
          builder
            .where("la.email", "like", `%${search}%`)
            .orWhere("la.ip_address", "like", `%${search}%`)
            .orWhere("u.name", "like", `%${search}%`)
            .orWhere("u.email", "like", `%${search}%`);
        });
      }

      const attempts = await query.limit(parsedLimit).offset(parsedOffset);

      let totalQuery = db("login_attempts as la")
        .count("* as count")
        .leftJoin("users as u", "u.id", "la.user_id")
        .first();

      if (search) {
        totalQuery = totalQuery.where((builder) => {
          builder
            .where("la.email", "like", `%${search}%`)
            .orWhere("la.ip_address", "like", `%${search}%`)
            .orWhere("u.name", "like", `%${search}%`)
            .orWhere("u.email", "like", `%${search}%`);
        });
      }

      const total = await totalQuery;

      res.status(200).json({
        attempts,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar tentativas de login:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar tentativas de login",
      });
    }
  }

  static async failedAttemptsChart(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const rows = await db("login_attempts")
        .select(
          db.raw("DATE(attempted_at) as date"),
          db.raw("COUNT(*) as failed_count")
        )
        .where("successful", false)
        .whereRaw("attempted_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)")
        .groupByRaw("DATE(attempted_at)")
        .orderBy("date");

      res.status(200).json({ days: rows });
    } catch (error) {
      console.error("Erro ao buscar gráfico de tentativas falhadas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar gráfico de tentativas falhadas",
      });
    }
  }

  static async activeSessions(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const sessions = await db("refresh_tokens as rt")
        .join("users as u", "u.id", "rt.user_id")
        .select(
          "rt.user_id as userId",
          "u.name",
          "u.email",
          db.raw("COUNT(*) as sessionCount"),
          db.raw("MAX(rt.created_at) as lastActivity")
        )
        .where("rt.expires_at", ">", new Date())
        .groupBy("rt.user_id", "u.name", "u.email")
        .orderBy("sessionCount", "desc")
        .limit(20);

      res.status(200).json({ sessions });
    } catch (error) {
      console.error("Erro ao buscar sessões ativas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar sessões ativas",
      });
    }
  }
}
