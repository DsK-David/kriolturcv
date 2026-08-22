import { Request, Response } from "express";
import { db } from "../database/connection";

export class IslandsController {
  static async getAllIslands(_req: Request, res: Response): Promise<void> {
    try {
      const islands = await db("islands")
        .select("id", "name", "main_town", "photo_url", "featured")
        .orderBy([{ column: "featured", order: "desc" }, { column: "name", order: "asc" }]);

      res.status(200).json({ islands });
    } catch (error) {
      console.error("Erro ao buscar ilhas:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao buscar ilhas",
      });
    }
  }
}
