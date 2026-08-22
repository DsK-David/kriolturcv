import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminPaymentsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        search,
        status,
        from,
        to,
        limit = 50,
        offset = 0,
      } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("payments as p").leftJoin("users as u", "u.id", "p.user_id");

      if (search) {
        query = query.where((builder) => {
          builder
            .where("p.transaction_id", "like", `%${search}%`)
            .orWhere("u.name", "like", `%${search}%`)
            .orWhere("u.email", "like", `%${search}%`);
        });
      }

      if (status) {
        query = query.where("p.status", status as string);
      }

      if (from) {
        query = query.where("p.created_at", ">=", new Date(from as string));
      }

      if (to) {
        query = query.where("p.created_at", "<=", new Date(to as string));
      }

      const payments = await query
        .clone()
        .select("p.*", "u.name as user_name", "u.email as user_email")
        .orderBy("p.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("p.id as count").first();

      res.status(200).json({
        payments,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar pagamentos:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar pagamentos",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const payment = await db("payments as p")
        .leftJoin("users as u", "u.id", "p.user_id")
        .select("p.*", "u.name as user_name", "u.email as user_email")
        .where("p.id", id)
        .first();

      if (!payment) {
        res.status(404).json({ error: "Pagamento não encontrado" });
        return;
      }

      res.status(200).json(payment);
    } catch (error) {
      console.error("Erro ao buscar pagamento:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar pagamento",
      });
    }
  }

  static async refund(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const payment = await db("payments").where({ id }).first();
      if (!payment) {
        res.status(404).json({ error: "Pagamento não encontrado" });
        return;
      }

      if (payment.status === "refunded") {
        res.status(400).json({ error: "Pagamento já foi reembolsado" });
        return;
      }

      if (payment.status !== "completed") {
        res
          .status(400)
          .json({ error: "Apenas pagamentos concluídos podem ser reembolsados" });
        return;
      }

      await db("payments").where({ id }).update({
        status: "refunded",
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "refund", "payment", Number(id), {
        amount_cve: payment.amount_cve,
        transaction_id: payment.transaction_id,
      });

      res.status(200).json({ message: "Pagamento reembolsado com sucesso" });
    } catch (error) {
      console.error("Erro ao reembolsar pagamento:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao reembolsar pagamento",
      });
    }
  }
}
