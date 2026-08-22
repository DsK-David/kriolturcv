import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminInvoicesController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("invoices as i").leftJoin("users as u", "u.id", "i.user_id");

      if (status) {
        query = query.where("i.status", status as string);
      }

      const invoices = await query
        .clone()
        .select("i.*", "u.name as user_name", "u.email as user_email")
        .orderBy("i.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("i.id as count").first();

      res.status(200).json({
        invoices,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar faturas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar faturas",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await db("invoices as i")
        .leftJoin("users as u", "u.id", "i.user_id")
        .select("i.*", "u.name as user_name", "u.email as user_email")
        .where("i.id", id)
        .first();

      if (!invoice) {
        res.status(404).json({ error: "Fatura não encontrada" });
        return;
      }

      res.status(200).json(invoice);
    } catch (error) {
      console.error("Erro ao buscar fatura:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar fatura",
      });
    }
  }

  static async markAsPaid(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const invoice = await db("invoices").where({ id }).first();
      if (!invoice) {
        res.status(404).json({ error: "Fatura não encontrada" });
        return;
      }

      if (invoice.status === "paid") {
        res.status(400).json({ error: "Fatura já foi paga" });
        return;
      }

      await db("invoices")
        .where({ id })
        .update({
          status: "paid",
          paid_at: new Date(),
          updated_at: new Date(),
        });

      await AdminAuditService.log(req, "mark_as_paid", "invoice", Number(id), {
        amount_cve: invoice.amount_cve,
        invoice_number: invoice.invoice_number,
      });

      res.status(200).json({ message: "Fatura marcada como paga" });
    } catch (error) {
      console.error("Erro ao marcar fatura como paga:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao marcar fatura como paga",
      });
    }
  }
}
