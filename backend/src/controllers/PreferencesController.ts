import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

interface UserPreferences {
  id: number;
  user_id: number;
  push_notifications: boolean;
  location_services: boolean;
  app_language: "pt-BR" | "en" | "es";
}

export class PreferencesController {
  /**
   * Obter preferências do usuário
   */
  static async getPreferences(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      let preferences = await db<UserPreferences>("user_preferences")
        .where({ user_id: userId })
        .first();

      // Se não existir, criar com valores padrão
      if (!preferences) {
        const [id] = await db("user_preferences").insert({
          user_id: userId,
          push_notifications: true,
          location_services: true,
          app_language: "pt-BR",
        });

        preferences = await db<UserPreferences>("user_preferences")
          .where({ id })
          .first();
      }

      res.status(200).json({
        pushNotifications: Boolean(preferences!.push_notifications),
        locationServices: Boolean(preferences!.location_services),
        appLanguage: preferences!.app_language,
      });
    } catch (error) {
      console.error("Erro ao buscar preferências:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar preferências",
      });
    }
  }

  /**
   * Atualizar preferência de notificações push
   */
  static async updateNotifications(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { enabled } = req.body;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      if (typeof enabled !== "boolean") {
        res.status(400).json({
          error: "Parâmetro inválido",
          message: "O campo 'enabled' deve ser booleano",
        });
        return;
      }

      // Verificar se preferências existem
      const exists = await db("user_preferences")
        .where({ user_id: userId })
        .first();

      if (!exists) {
        // Criar se não existir
        await db("user_preferences").insert({
          user_id: userId,
          push_notifications: enabled,
          location_services: true,
          app_language: "pt-BR",
        });
      } else {
        // Atualizar
        await db("user_preferences")
          .where({ user_id: userId })
          .update({ push_notifications: enabled });
      }

      res.status(200).json({
        message: "Preferência de notificações atualizada",
        pushNotifications: enabled,
      });
    } catch (error) {
      console.error("Erro ao atualizar notificações:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar preferência de notificações",
      });
    }
  }

  /**
   * Atualizar preferência de serviços de localização
   */
  static async updateLocationServices(
    req: AuthRequest,
    res: Response
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { enabled } = req.body;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      if (typeof enabled !== "boolean") {
        res.status(400).json({
          error: "Parâmetro inválido",
          message: "O campo 'enabled' deve ser booleano",
        });
        return;
      }

      // Verificar se preferências existem
      const exists = await db("user_preferences")
        .where({ user_id: userId })
        .first();

      if (!exists) {
        // Criar se não existir
        await db("user_preferences").insert({
          user_id: userId,
          push_notifications: true,
          location_services: enabled,
          app_language: "pt-BR",
        });
      } else {
        // Atualizar
        await db("user_preferences")
          .where({ user_id: userId })
          .update({ location_services: enabled });
      }

      res.status(200).json({
        message: "Preferência de localização atualizada",
        locationServices: enabled,
      });
    } catch (error) {
      console.error("Erro ao atualizar localização:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar preferência de localização",
      });
    }
  }

  /**
   * Atualizar idioma do aplicativo
   */
  static async updateLanguage(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { language } = req.body;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const validLanguages = ["pt-BR", "en", "es"];
      if (!language || !validLanguages.includes(language)) {
        res.status(400).json({
          error: "Idioma inválido",
          message: "Os idiomas suportados são: pt-BR, en, es",
        });
        return;
      }

      // Verificar se preferências existem
      const exists = await db("user_preferences")
        .where({ user_id: userId })
        .first();

      if (!exists) {
        // Criar se não existir
        await db("user_preferences").insert({
          user_id: userId,
          push_notifications: true,
          location_services: true,
          app_language: language,
        });
      } else {
        // Atualizar
        await db("user_preferences")
          .where({ user_id: userId })
          .update({ app_language: language });
      }

      res.status(200).json({
        message: "Idioma atualizado com sucesso",
        appLanguage: language,
      });
    } catch (error) {
      console.error("Erro ao atualizar idioma:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar idioma",
      });
    }
  }
}
