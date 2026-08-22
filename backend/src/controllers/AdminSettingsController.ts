import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

export class AdminSettingsController {
  static async list(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const settings = await db("admin_settings").orderBy("key");

      res.status(200).json({ settings });
    } catch (error) {
      console.error("Erro ao listar configurações:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar configurações",
      });
    }
  }

  static async getByKey(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { key } = req.params;

      const setting = await db("admin_settings").where({ key }).first();
      if (!setting) {
        res.status(404).json({ error: "Configuração não encontrada" });
        return;
      }

      res.status(200).json(setting);
    } catch (error) {
      console.error("Erro ao buscar configuração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar configuração",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { key } = req.params;
      const { value, type } = req.body;

      let parsedValue = value;

      if (type === "boolean") {
        parsedValue = value === "true" || value === true;
      }

      const existing = await db("admin_settings").where({ key }).first();

      if (existing) {
        await db("admin_settings")
          .where({ key })
          .update({
            value: String(parsedValue),
            type: type || existing.type,
            updated_at: new Date(),
          });
      } else {
        await db("admin_settings").insert({
          key,
          value: String(parsedValue),
          type: type || "string",
          created_at: new Date(),
          updated_at: new Date(),
        });
      }

      await AdminAuditService.log(req, "update", "admin_setting", null, {
        key,
        value: parsedValue,
      });

      res.status(200).json({ message: "Configuração atualizada com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar configuração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar configuração",
      });
    }
  }
}
