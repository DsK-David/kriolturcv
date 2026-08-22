import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

interface UserProfile {
  id: number;
  user_id: number;
  places_visited: number;
  favorite_count: number;
  reviews_count: number;
  member_since: string;
}

export class ProfileController {
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      const user = await db("users")
        .where({ id: userId })
        .select(
          "id",
          "email",
          "phone",
          "name",
          "avatar_url",
          "email_verified_at",
          "phone_verified_at",
          "created_at"
        )
        .first();

      if (!user) {
        res.status(404).json({
          error: "Usuário não encontrado",
        });
        return;
      }

      const profile = await db<UserProfile>("user_profiles")
        .where({ user_id: userId })
        .first();

      res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          name: user.name,
          avatar: user.avatar_url,
          emailVerified: !!user.email_verified_at,
          phoneVerified: !!user.phone_verified_at,
        },
        profile: {
          memberSince: profile?.member_since || "Recente",
          placesVisited: profile?.places_visited || 0,
          favoriteCount: profile?.favorite_count || 0,
          reviewsCount: profile?.reviews_count || 0,
        },
      });
    } catch (error) {
      console.error("Erro ao buscar perfil:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar perfil",
      });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const { name, phone, avatarUrl } = req.body;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      const updateData: Record<string, string> = {};
      if (name) updateData.name = name;
      if (phone) updateData.phone = phone;
      if (avatarUrl) updateData.avatar_url = avatarUrl;

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({
          error: "Nenhum dado para atualizar",
        });
        return;
      }

      await db("users").where({ id: userId }).update(updateData);

      const updatedUser = await db("users")
        .where({ id: userId })
        .select("id", "email", "phone", "name", "avatar_url")
        .first();

      res.status(200).json({
        message: "Perfil atualizado com sucesso",
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          phone: updatedUser.phone,
          name: updatedUser.name,
          avatar: updatedUser.avatar_url,
        },
      });
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar perfil",
      });
    }
  }
}
