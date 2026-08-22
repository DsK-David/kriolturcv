import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminSubscriptionsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { plan, status, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("subscriptions as s").leftJoin("users as u", "u.id", "s.user_id");

      if (plan) {
        query = query.where("s.plan", plan as string);
      }

      if (status) {
        query = query.where("s.status", status as string);
      }

      const subscriptions = await query
        .clone()
        .select("s.*", "u.name as user_name", "u.email as user_email")
        .orderBy("s.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("s.id as count").first();

      res.status(200).json({
        subscriptions,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar subscrições:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar subscrições",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const subscription = await db("subscriptions as s")
        .leftJoin("users as u", "u.id", "s.user_id")
        .select("s.*", "u.name as user_name", "u.email as user_email")
        .where("s.id", id)
        .first();

      if (!subscription) {
        res.status(404).json({ error: "Subscrição não encontrada" });
        return;
      }

      res.status(200).json(subscription);
    } catch (error) {
      console.error("Erro ao buscar subscrição:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar subscrição",
      });
    }
  }

  static async cancel(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const subscription = await db("subscriptions").where({ id }).first();
      if (!subscription) {
        res.status(404).json({ error: "Subscrição não encontrada" });
        return;
      }

      if (subscription.status === "cancelled") {
        res.status(400).json({ error: "Subscrição já foi cancelada" });
        return;
      }

      await db("subscriptions")
        .where({ id })
        .update({
          status: "cancelled",
          cancelled_at: new Date(),
          updated_at: new Date(),
        });

      await AdminAuditService.log(
        req,
        "cancel",
        "subscription",
        Number(id),
        { plan: subscription.plan }
      );

      res.status(200).json({ message: "Subscrição cancelada com sucesso" });
    } catch (error) {
      console.error("Erro ao cancelar subscrição:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao cancelar subscrição",
      });
    }
  }
}
