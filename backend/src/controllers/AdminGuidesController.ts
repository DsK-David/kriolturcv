import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

function parseGuide(guide: any) {
  return {
    ...guide,
    specialties:
      typeof guide.specialties === "string"
        ? JSON.parse(guide.specialties)
        : guide.specialties,
    languages:
      typeof guide.languages === "string"
        ? JSON.parse(guide.languages)
        : guide.languages,
    verified: Boolean(guide.verified),
  };
}

export class AdminGuidesController {
  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        name,
        avatar,
        phone,
        specialties,
        languages,
        island,
        hourly_rate,
        availability = "available",
        verified = false,
      } = req.body;

      const [id] = await db("guides").insert({
        name,
        avatar,
        phone,
        specialties: JSON.stringify(specialties),
        languages: JSON.stringify(languages),
        island,
        hourly_rate,
        availability,
        verified,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const guide = await db("guides").where({ id }).first();

      await AdminAuditService.log(req, "guide.create", "guide", id, {
        name,
        island,
      });

      res.status(201).json(parseGuide(guide));
    } catch (error) {
      console.error("Erro ao criar guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar guia",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const existing = await db("guides").where({ id }).first();

      if (!existing) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      const updates: Record<string, unknown> = { updated_at: new Date() };
      const allowedFields = [
        "name",
        "avatar",
        "phone",
        "island",
        "hourly_rate",
        "availability",
        "verified",
      ];
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) updates[field] = req.body[field];
      }
      if (req.body.specialties !== undefined) {
        updates.specialties = JSON.stringify(req.body.specialties);
      }
      if (req.body.languages !== undefined) {
        updates.languages = JSON.stringify(req.body.languages);
      }

      await db("guides").where({ id }).update(updates);
      const guide = await db("guides").where({ id }).first();

      await AdminAuditService.log(req, "guide.update", "guide", Number(id), {
        fields: Object.keys(updates),
      });

      res.status(200).json(parseGuide(guide));
    } catch (error) {
      console.error("Erro ao atualizar guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar guia",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const existing = await db("guides").where({ id }).first();

      if (!existing) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      await db("guides").where({ id }).del();

      await AdminAuditService.log(req, "guide.delete", "guide", Number(id), {
        name: existing.name,
      });

      res.status(200).json({ message: "Guia removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover guia:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover guia",
      });
    }
  }
}
