import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminSupportController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        status,
        priority,
        search,
        limit = 50,
        offset = 0,
      } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("support_tickets as t")
        .leftJoin("users as u", "u.id", "t.user_id")
        .leftJoin("users as a", "a.id", "t.assigned_to");

      if (status) {
        query = query.where("t.status", status as string);
      }

      if (priority) {
        query = query.where("t.priority", priority as string);
      }

      if (search) {
        query = query.where("t.subject", "like", `%${search}%`);
      }

      const tickets = await query
        .clone()
        .select(
          "t.*",
          "u.name as user_name",
          "u.email as user_email",
          "a.name as assigned_name",
          "a.email as assigned_email"
        )
        .orderBy("t.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("t.id as count").first();

      res.status(200).json({
        tickets,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar tickets:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar tickets",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const ticket = await db("support_tickets as t")
        .leftJoin("users as u", "u.id", "t.user_id")
        .leftJoin("users as a", "a.id", "t.assigned_to")
        .select(
          "t.*",
          "u.name as user_name",
          "u.email as user_email",
          "a.name as assigned_name",
          "a.email as assigned_email"
        )
        .where("t.id", id)
        .first();

      if (!ticket) {
        res.status(404).json({ error: "Ticket não encontrado" });
        return;
      }

      res.status(200).json(ticket);
    } catch (error) {
      console.error("Erro ao buscar ticket:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar ticket",
      });
    }
  }

  static async updateStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const ticket = await db("support_tickets").where({ id }).first();
      if (!ticket) {
        res.status(404).json({ error: "Ticket não encontrado" });
        return;
      }

      await db("support_tickets")
        .where({ id })
        .update({ status, updated_at: new Date() });

      await AdminAuditService.log(
        req,
        "update_status",
        "support_ticket",
        Number(id),
        { from: ticket.status, to: status }
      );

      res
        .status(200)
        .json({ message: "Estado do ticket atualizado com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar estado do ticket:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar estado do ticket",
      });
    }
  }

  static async assignTicket(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { assigned_to } = req.body;

      const ticket = await db("support_tickets").where({ id }).first();
      if (!ticket) {
        res.status(404).json({ error: "Ticket não encontrado" });
        return;
      }

      const user = await db("users").where({ id: assigned_to }).first();
      if (!user) {
        res.status(404).json({ error: "Utilizador não encontrado" });
        return;
      }

      await db("support_tickets")
        .where({ id })
        .update({ assigned_to, updated_at: new Date() });

      await AdminAuditService.log(
        req,
        "assign",
        "support_ticket",
        Number(id),
        { assigned_to }
      );

      res.status(200).json({ message: "Ticket atribuído com sucesso" });
    } catch (error) {
      console.error("Erro ao atribuir ticket:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atribuir ticket",
      });
    }
  }
}
