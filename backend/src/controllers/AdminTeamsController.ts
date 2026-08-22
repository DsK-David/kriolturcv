import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";
import { AdminAuditService } from "../services/AdminAuditService";

const MAX_PAGE_LIMIT = 100;

export class AdminTeamsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { search, limit = 50, offset = 0 } = req.query;

      const parsedLimit = Math.min(Number(limit) || 50, MAX_PAGE_LIMIT);
      const parsedOffset = Math.max(Number(offset) || 0, 0);

      let query = db("admin_teams as t")
        .leftJoin("users as u", "u.id", "t.leader_id")
        .leftJoin("admin_team_members as tm", "tm.team_id", "t.id")
        .select(
          "t.id",
          "t.name",
          "t.description",
          "t.leader_id",
          "u.name as leader_name",
          "u.email as leader_email",
          "t.created_at"
        )
        .count("tm.id as member_count")
        .groupBy("t.id")
        .orderBy("t.created_at", "desc");

      if (search) {
        query = query.where("t.name", "like", `%${search}%`);
      }

      const teams = await query.limit(parsedLimit).offset(parsedOffset);

      let totalQuery = db("admin_teams");
      if (search) {
        totalQuery = totalQuery.where("name", "like", `%${search}%`);
      }
      const total = await totalQuery.count("* as count").first();

      res.status(200).json({
        teams,
        pagination: {
          total: total?.count || 0,
          limit: parsedLimit,
          offset: parsedOffset,
        },
      });
    } catch (error) {
      console.error("Erro ao listar equipas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao listar equipas",
      });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const team = await db("admin_teams as t")
        .leftJoin("users as u", "u.id", "t.leader_id")
        .select(
          "t.id",
          "t.name",
          "t.description",
          "t.leader_id",
          "u.name as leader_name",
          "u.email as leader_email",
          "t.created_at",
          "t.updated_at"
        )
        .where("t.id", id)
        .first();

      if (!team) {
        res.status(404).json({ error: "Equipa não encontrada" });
        return;
      }

      const members = await db("admin_team_members as tm")
        .join("users as u", "u.id", "tm.user_id")
        .select(
          "tm.id",
          "tm.user_id",
          "u.name",
          "u.email",
          "tm.role",
          "tm.created_at"
        )
        .where("tm.team_id", id);

      res.status(200).json({ ...team, members });
    } catch (error) {
      console.error("Erro ao buscar equipa:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar equipa",
      });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { name, description, leader_id } = req.body;

      const [newId] = await db("admin_teams").insert({
        name,
        description,
        leader_id,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await AdminAuditService.log(req, "create", "admin_team", newId, {
        name,
        leader_id,
      });

      res.status(201).json({ id: newId, message: "Equipa criada com sucesso" });
    } catch (error) {
      console.error("Erro ao criar equipa:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao criar equipa",
      });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description, leader_id } = req.body;

      const existing = await db("admin_teams").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Equipa não encontrada" });
        return;
      }

      await db("admin_teams")
        .where({ id })
        .update({
          name,
          description,
          leader_id,
          updated_at: new Date(),
        });

      await AdminAuditService.log(req, "update", "admin_team", Number(id), {
        name,
        leader_id,
      });

      res.status(200).json({ message: "Equipa atualizada com sucesso" });
    } catch (error) {
      console.error("Erro ao atualizar equipa:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar equipa",
      });
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existing = await db("admin_teams").where({ id }).first();
      if (!existing) {
        res.status(404).json({ error: "Equipa não encontrada" });
        return;
      }

      await db("admin_team_members").where({ team_id: id }).del();
      await db("admin_teams").where({ id }).del();

      await AdminAuditService.log(req, "delete", "admin_team", Number(id));

      res.status(200).json({ message: "Equipa removida com sucesso" });
    } catch (error) {
      console.error("Erro ao remover equipa:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover equipa",
      });
    }
  }

  static async addMember(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id: team_id } = req.params;
      const { user_id } = req.body;

      const team = await db("admin_teams").where({ id: team_id }).first();
      if (!team) {
        res.status(404).json({ error: "Equipa não encontrada" });
        return;
      }

      const user = await db("users").where({ id: user_id }).first();
      if (!user) {
        res.status(404).json({ error: "Utilizador não encontrado" });
        return;
      }

      const existing = await db("admin_team_members")
        .where({ team_id, user_id })
        .first();
      if (existing) {
        res.status(409).json({ error: "Membro já pertence a esta equipa" });
        return;
      }

      const [newId] = await db("admin_team_members").insert({
        team_id,
        user_id,
        created_at: new Date(),
      });

      await AdminAuditService.log(
        req,
        "create",
        "admin_team_member",
        newId,
        { team_id, user_id }
      );

      res
        .status(201)
        .json({ id: newId, message: "Membro adicionado com sucesso" });
    } catch (error) {
      console.error("Erro ao adicionar membro:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao adicionar membro",
      });
    }
  }

  static async removeMember(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id, userId } = req.params;

      const member = await db("admin_team_members")
        .where({ team_id: id, user_id: userId })
        .first();
      if (!member) {
        res.status(404).json({ error: "Membro não encontrado" });
        return;
      }

      await db("admin_team_members")
        .where({ team_id: id, user_id: userId })
        .del();

      await AdminAuditService.log(
        req,
        "delete",
        "admin_team_member",
        member.id,
        { team_id: Number(id), user_id: Number(userId) }
      );

      res.status(200).json({ message: "Membro removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover membro:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao remover membro",
      });
    }
  }
}
