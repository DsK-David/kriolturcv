import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminNotificationsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { read, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("admin_notifications");

      if (read !== undefined) {
        query = query.where("read", read === "true" || read === "1");
      }

      const notifications = await query
        .clone()
        .orderBy("created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("* as count").first();

      res.status(200).json({
        notifications,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar notificações:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar notificações",
      });
    }
  }

  static async markAsRead(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const notification = await db("admin_notifications").where({ id }).first();
      if (!notification) {
        res.status(404).json({ error: "Notificação não encontrada" });
        return;
      }

      await db("admin_notifications").where({ id }).update({ read: true });

      res.status(200).json({ message: "Notificação marcada como lida" });
    } catch (error) {
      console.error("Erro ao marcar notificação como lida:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao marcar notificação como lida",
      });
    }
  }

  static async markAllAsRead(_req: AuthRequest, res: Response): Promise<void> {
    try {
      await db("admin_notifications").where({ read: false }).update({ read: true });

      res
        .status(200)
        .json({ message: "Todas as notificações marcadas como lidas" });
    } catch (error) {
      console.error("Erro ao marcar notificações como lidas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao marcar notificações como lidas",
      });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { title, message, type, link } = req.body;

      const [newId] = await db("admin_notifications").insert({
        admin_user_id: req.user!.userId,
        title,
        message,
        type: type || "info",
        link,
        read: false,
        created_at: new Date(),
      });

      await AdminAuditService.log(
        req,
        "create",
        "admin_notification",
        newId,
        { title, type }
      );

      res
        .status(201)
        .json({ id: newId, message: "Notificação criada com sucesso" });
    } catch (error) {
      console.error("Erro ao criar notificação:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar notificação",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existing = await db("admin_notifications").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Notificação não encontrada" });
        return;
      }

      await db("admin_notifications").where({ id }).del();

      await AdminAuditService.log(
        req,
        "delete",
        "admin_notification",
        Number(id)
      );

      res.status(200).json({ message: "Notificação removida com sucesso" });
    } catch (error) {
      console.error("Erro ao remover notificação:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover notificação",
      });
    }
  }
}
