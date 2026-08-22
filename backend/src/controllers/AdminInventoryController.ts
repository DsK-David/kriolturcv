import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminInventoryController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { search, status, category, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("inventory_items");

      if (search) {
        query = query.where("name", "like", `%${search}%`);
      }

      if (status) {
        query = query.where("status", status as string);
      }

      if (category) {
        query = query.where("category", category as string);
      }

      const items = await query
        .clone()
        .orderBy("created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("* as count").first();

      res.status(200).json({
        items,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar inventário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar inventário",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const item = await db("inventory_items").where({ id }).first();
      if (!item) {
        res.status(404).json({ error: "Item não encontrado" });
        return;
      }

      res.status(200).json(item);
    } catch (error) {
      console.error("Erro ao buscar item:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar item",
      });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, description, category, quantity, unit, unit_price, status } =
        req.body;

      const [newId] = await db("inventory_items").insert({
        name,
        description,
        category,
        quantity,
        unit,
        unit_price_cve: unit_price,
        status: status || "in_stock",
        created_at: new Date(),
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "create", "inventory_item", newId, {
        name,
        unit_price_cve: unit_price,
      });

      res
        .status(201)
        .json({ id: newId, message: "Item criado com sucesso" });
    } catch (error) {
      console.error("Erro ao criar item:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar item",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description, category, quantity, unit, unit_price, status } =
        req.body;

      const existing = await db("inventory_items").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Item não encontrado" });
        return;
      }

      await db("inventory_items")
        .where({ id })
        .update({
          name,
          description,
          category,
          quantity,
          unit,
          unit_price_cve: unit_price,
          status,
          updated_at: new Date(),
        });

      await AdminAuditService.log(req, "update", "inventory_item", Number(id), {
        name,
        unit_price_cve: unit_price,
      });

      res.status(200).json({ message: "Item atualizado com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar item:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar item",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existing = await db("inventory_items").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Item não encontrado" });
        return;
      }

      await db("inventory_items").where({ id }).del();

      await AdminAuditService.log(req, "delete", "inventory_item", Number(id));

      res.status(200).json({ message: "Item removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover item:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover item",
      });
    }
  }
}
