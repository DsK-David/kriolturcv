import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

export class AdminIntegrationsController {
  static async list(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const integrations = await db("integrations").orderBy("name");

      res.status(200).json({ integrations });
    } catch (error) {
      console.error("Erro ao listar integrações:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar integrações",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const integration = await db("integrations").where({ id }).first();
      if (!integration) {
        res.status(404).json({ error: "Integração não encontrada" });
        return;
      }

      res.status(200).json(integration);
    } catch (error) {
      console.error("Erro ao buscar integração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar integração",
      });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, provider, config } = req.body;

      const [newId] = await db("integrations").insert({
        name,
        provider,
        config: config ? JSON.stringify(config) : null,
        api_key: "placeholder",
        enabled: false,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "create", "integration", newId, {
        name,
        provider,
      });

      res
        .status(201)
        .json({ id: newId, message: "Integração criada com sucesso" });
    } catch (error) {
      console.error("Erro ao criar integração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar integração",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, provider, config } = req.body;

      const existing = await db("integrations").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Integração não encontrada" });
        return;
      }

      await db("integrations")
        .where({ id })
        .update({
          name,
          provider,
          config: config ? JSON.stringify(config) : null,
          updated_at: new Date(),
        });

      await AdminAuditService.log(req, "update", "integration", Number(id), {
        name,
        provider,
      });

      res.status(200).json({ message: "Integração atualizada com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar integração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar integração",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existing = await db("integrations").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Integração não encontrada" });
        return;
      }

      await db("integrations").where({ id }).del();

      await AdminAuditService.log(req, "delete", "integration", Number(id));

      res.status(200).json({ message: "Integração removida com sucesso" });
    } catch (error) {
      console.error("Erro ao remover integração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover integração",
      });
    }
  }

  static async toggle(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const integration = await db("integrations").where({ id }).first();
      if (!integration) {
        res.status(404).json({ error: "Integração não encontrada" });
        return;
      }

      const newEnabled = !integration.enabled;

      await db("integrations")
        .where({ id })
        .update({ enabled: newEnabled, updated_at: new Date() });

      await AdminAuditService.log(req, "toggle", "integration", Number(id), {
        enabled: newEnabled,
      });

      res.status(200).json({
        message: newEnabled
          ? "Integração ativada com sucesso"
          : "Integração desativada com sucesso",
        enabled: newEnabled,
      });
    } catch (error) {
      console.error("Erro ao alternar integração:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao alternar integração",
      });
    }
  }
}
