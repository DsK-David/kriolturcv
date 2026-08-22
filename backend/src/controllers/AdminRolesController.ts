import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminRolesController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      const roles = await db("admin_roles as r")
        .leftJoin("admin_role_assignments as ra", "ra.role_id", "r.id")
        .select(
          "r.id",
          "r.name",
          "r.slug",
          "r.description",
          "r.permissions",
          "r.created_at",
          "r.updated_at"
        )
        .count("ra.id as assignment_count")
        .groupBy("r.id")
        .orderBy("r.created_at", "desc")
        .limit(parsedLimit)
        .offset(parsedOffset);

      const total = await db("admin_roles").count("* as count").first();

      res.status(200).json({
        roles,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar papéis:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar papéis",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const role = await db("admin_roles").where({ id }).first();
      if (!role) {
        res.status(404).json({ error: "Papel não encontrado" });
        return;
      }

      const users = await db("admin_role_assignments as ra")
        .join("users as u", "u.id", "ra.user_id")
        .select("ra.id as assignment_id", "ra.user_id", "u.name", "u.email", "ra.created_at")
        .where("ra.role_id", id);

      res.status(200).json({ ...role, users });
    } catch (error) {
      console.error("Erro ao buscar papel:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar papel",
      });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, slug, description, permissions } = req.body;

      const [newId] = await db("admin_roles").insert({
        name,
        slug,
        description,
        permissions: permissions ? JSON.stringify(permissions) : null,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "create", "admin_role", newId, {
        name,
        slug,
      });

      res.status(201).json({ id: newId, message: "Papel criado com sucesso" });
    } catch (error) {
      console.error("Erro ao criar papel:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar papel",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, slug, description, permissions } = req.body;

      const existing = await db("admin_roles").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Papel não encontrado" });
        return;
      }

      await db("admin_roles")
        .where({ id })
        .update({
          name,
          slug,
          description,
          permissions: permissions ? JSON.stringify(permissions) : null,
          updated_at: new Date(),
        });

      await AdminAuditService.log(req, "update", "admin_role", Number(id), {
        name,
        slug,
      });

      res.status(200).json({ message: "Papel atualizado com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar papel:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar papel",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existing = await db("admin_roles").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Papel não encontrado" });
        return;
      }

      await db("admin_role_assignments").where({ role_id: id }).del();
      await db("admin_roles").where({ id }).del();

      await AdminAuditService.log(req, "delete", "admin_role", Number(id));

      res.status(200).json({ message: "Papel removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover papel:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover papel",
      });
    }
  }

  static async assignRole(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id: role_id } = req.params;
      const { user_id } = req.body;

      const role = await db("admin_roles").where({ id: role_id }).first();
      if (!role) {
        res.status(404).json({ error: "Papel não encontrado" });
        return;
      }

      const user = await db("users").where({ id: user_id }).first();
      if (!user) {
        res.status(404).json({ error: "Utilizador não encontrado" });
        return;
      }

      const existing = await db("admin_role_assignments")
        .where({ user_id, role_id })
        .first();
      if (existing) {
        res.status(409).json({ error: "Utilizador já possui este papel" });
        return;
      }

      const [newId] = await db("admin_role_assignments").insert({
        user_id,
        role_id,
        created_at: new Date(),
      });

      await AdminAuditService.log(
        req,
        "create",
        "admin_role_assignment",
        newId,
        { user_id, role_id }
      );

      res
        .status(201)
        .json({ id: newId, message: "Papel atribuído com sucesso" });
    } catch (error) {
      console.error("Erro ao atribuir papel:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atribuir papel",
      });
    }
  }

  static async removeAssignment(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id, assignmentId } = req.params;

      const assignment = await db("admin_role_assignments")
        .where({ id: assignmentId, role_id: id })
        .first();
      if (!assignment) {
        res.status(404).json({ error: "Atribuição não encontrada" });
        return;
      }

      await db("admin_role_assignments").where({ id: assignmentId }).del();

      await AdminAuditService.log(
        req,
        "delete",
        "admin_role_assignment",
        Number(assignmentId),
        { role_id: Number(id), user_id: assignment.user_id }
      );

      res.status(200).json({ message: "Atribuição removida com sucesso" });
    } catch (error) {
      console.error("Erro ao remover atribuição:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover atribuição",
      });
    }
  }
}
