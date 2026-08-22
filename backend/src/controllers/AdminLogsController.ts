import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

const MAX_PAGE_LIMIT = 100;

export class AdminLogsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        entity_type,
        action,
        admin_user_id,
        from,
        to,
        limit = 50,
        offset = 0,
      } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("admin_audit_logs as l").leftJoin("users as u", "u.id", "l.admin_user_id");

      if (entity_type) query = query.where("l.entity_type", entity_type as string);
      if (action) query = query.where("l.action", action as string);
      if (admin_user_id) query = query.where("l.admin_user_id", Number(admin_user_id));
      if (from) query = query.where("l.created_at", ">=", from as string);
      if (to) query = query.where("l.created_at", "<=", to as string);

      const logs = await query
        .clone()
        .select(
          "l.id",
          "l.action",
          "l.entity_type",
          "l.entity_id",
          "l.details",
          "l.ip_address",
          "l.created_at",
          "u.id as admin_user_id",
          "u.name as admin_name",
          "u.email as admin_email"
        )
        .orderBy("l.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const parsedLogs = logs.map((log) => ({
        ...log,
        details:
          typeof log.details === "string" ? JSON.parse(log.details) : log.details,
      }));

      const total = await query.clone().count("l.id as count").first();

      res.status(200).json({
        logs: parsedLogs,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar logs:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar logs",
      });
    }
  }
}
