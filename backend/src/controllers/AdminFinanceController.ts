import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

export class AdminFinanceController {
  static async overview(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const revenueResult = await db("payments")
        .where("status", "completed")
        .sum("amount_cve as total")
        .first();

      const pendingInvoices = await db("invoices")
        .count("* as count")
        .where("status", "pending")
        .first();

      const activeSubscriptions = await db("subscriptions")
        .count("* as count")
        .where("status", "active")
        .first();

      const mrrResult = await db("payments")
        .where("status", "completed")
        .whereRaw(
          "paid_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)"
        )
        .sum("amount_cve as total")
        .first();

      res.status(200).json({
        total_revenue: Number(revenueResult?.total) || 0,
        pending_invoices: Number(pendingInvoices?.count) || 0,
        active_subscriptions: Number(activeSubscriptions?.count) || 0,
        mrr_estimate: Number(mrrResult?.total) || 0,
      });
    } catch (error) {
      console.error("Erro ao buscar visão financeira:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar visão financeira",
      });
    }
  }

  static async revenueChart(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const rows = await db("payments")
        .select(
          db.raw("DATE_FORMAT(paid_at, '%Y-%m') as month"),
          db.raw("SUM(amount_cve) as revenue"),
          db.raw("COUNT(*) as count")
        )
        .where("status", "completed")
        .whereRaw("paid_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)")
        .groupBy("month")
        .orderBy("month");

      res.status(200).json({ months: rows });
    } catch (error) {
      console.error("Erro ao buscar gráfico de receita:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar gráfico de receita",
      });
    }
  }
}
