import { Response } from "express";
import { AuthRequest } from "../../middleware/authenticate";
import { GetProfileUseCase, UserNotFoundError } from "./GetProfileUseCase";
import { KnexProfileRepository } from "./ProfileRepository";
import { NoFieldsToUpdateError, UpdateProfileUseCase } from "./UpdateProfileUseCase";

const repository = new KnexProfileRepository();
const getProfile = new GetProfileUseCase(repository);
const updateProfile = new UpdateProfileUseCase(repository);

export class ProfileController {
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const result = await getProfile.execute(userId);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }
      console.error("Erro ao buscar perfil:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar perfil" });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const user = await updateProfile.execute(userId, req.body);
      res.status(200).json({ message: "Perfil atualizado com sucesso", user });
    } catch (error) {
      if (error instanceof NoFieldsToUpdateError) {
        res.status(400).json({ error: "Nenhum dado para atualizar" });
        return;
      }
      console.error("Erro ao atualizar perfil:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao atualizar perfil" });
    }
  }
}
