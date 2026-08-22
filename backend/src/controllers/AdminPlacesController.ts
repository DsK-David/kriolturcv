import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

export class AdminPlacesController {
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        name,
        island,
        category,
        latitude,
        longitude,
        description,
        image_url,
        opening_hours = null,
        entry_price = null,
      } = req.body;

      const [id] = await db("tourist_places").insert({
        name,
        island,
        category,
        latitude,
        longitude,
        description,
        image_url,
        opening_hours,
        entry_price,
        likes: 0,
        rating: 0,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const place = await db("tourist_places").where({ id }).first();

      await AdminAuditService.log(req, "place.create", "place", id, {
        name,
        island,
      });

      res.status(201).json(place);
    } catch (error) {
      console.error("Erro ao criar lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar lugar",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const existing = await db("tourist_places").where({ id }).first();

      if (!existing) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }

      const updates: Record<string, unknown> = { updated_at: new Date() };
      const allowedFields = [
        "name",
        "island",
        "category",
        "latitude",
        "longitude",
        "description",
        "image_url",
        "opening_hours",
        "entry_price",
      ];
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) updates[field] = req.body[field];
      }

      await db("tourist_places").where({ id }).update(updates);
      const place = await db("tourist_places").where({ id }).first();

      await AdminAuditService.log(req, "place.update", "place", Number(id), {
        fields: Object.keys(updates),
      });

      res.status(200).json(place);
    } catch (error) {
      console.error("Erro ao atualizar lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar lugar",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const existing = await db("tourist_places").where({ id }).first();

      if (!existing) {
        res.status(404).json({ error: "Lugar não encontrado" });
        return;
      }

      await db("tourist_places").where({ id }).del();

      await AdminAuditService.log(req, "place.delete", "place", Number(id), {
        name: existing.name,
      });

      res.status(200).json({ message: "Lugar removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover lugar:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover lugar",
      });
    }
  }
}
