import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;
// Nunca expor password_hash pro backoffice.
const SAFE_COLUMNS = [
  "id",
  "email",
  "phone",
  "name",
  "avatar_url",
  "role",
  "blocked_at",
  "email_verified_at",
  "phone_verified_at",
  "created_at",
  "updated_at",
];

export class AdminUsersController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { search, role, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("users");

      if (search) {
        query = query.where((builder) => {
          builder
            .where("name", "like", `%${search}%`)
            .orWhere("email", "like", `%${search}%`);
        });
      }

      if (role) {
        query = query.where("role", role as string);
      }

      const users = await query
        .clone()
        .select(SAFE_COLUMNS)
        .orderBy("created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await query.clone().count("* as count").first();

      res.status(200).json({
        users,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar usuários:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar usuários",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await db("users").select(SAFE_COLUMNS).where({ id }).first();

      if (!user) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }

      const subscription = await db("subscriptions")
        .where({ user_id: id })
        .orderBy("created_at", "desc")
        .first();

      res.status(200).json({ ...user, subscription: subscription ?? null });
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar usuário",
      });
    }
  }

  static async updateRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (Number(id) === req.user?.userId && role !== "admin") {
        res.status(400).json({
          error: "Ação inválida",
          message: "Você não pode remover seu próprio acesso de administrador",
        });
        return;
      }

      const existing = await db("users").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }

      await db("users").where({ id }).update({ role, updated_at: new Date() });

      await AdminAuditService.log(req, "user.role_update", "user", Number(id), {
        from: existing.role,
        to: role,
      });

      res.status(200).json({ message: "Papel do usuário atualizado" });
    } catch (error) {
      console.error("Erro ao atualizar papel do usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar papel do usuário",
      });
    }
  }

  static async updateEmail(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { email } = req.body;

      const existing = await db("users").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }

      const conflict = await db("users")
        .where({ email })
        .whereNot({ id })
        .first();
      if (conflict) {
        res.status(409).json({
          error: "Email em uso",
          message: "Já existe uma conta com este email",
        });
        return;
      }

      await db("users").where({ id }).update({
        email,
        email_verified_at: null,
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "user.email_update", "user", Number(id), {
        from: existing.email,
        to: email,
      });

      res.status(200).json({ message: "Email atualizado" });
    } catch (error) {
      console.error("Erro ao atualizar email do usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar email",
      });
    }
  }

  static async setBlocked(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { blocked } = req.body;

      if (Number(id) === req.user?.userId && blocked) {
        res.status(400).json({
          error: "Ação inválida",
          message: "Você não pode bloquear sua própria conta",
        });
        return;
      }

      const existing = await db("users").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }

      await db("users")
        .where({ id })
        .update({
          blocked_at: blocked ? new Date() : null,
          updated_at: new Date(),
        });

      await AdminAuditService.log(
        req,
        blocked ? "user.block" : "user.unblock",
        "user",
        Number(id)
      );

      res.status(200).json({
        message: blocked ? "Usuário bloqueado" : "Usuário desbloqueado",
      });
    } catch (error) {
      console.error("Erro ao atualizar bloqueio do usuário:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar bloqueio do usuário",
      });
    }
  }
}
