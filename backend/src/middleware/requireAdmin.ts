import { Response, NextFunction } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "./authenticate";

// Roda depois de `authenticate`. Consulta o role direto no banco em vez de
// confiar num claim no JWT — assim bloquear/rebaixar um admin tem efeito
// imediato, sem esperar o access token expirar.
export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: "Não autenticado",
        message: "É necessário estar autenticado para acessar este recurso",
      });
      return;
    }

    const user = await db("users")
      .select("role", "blocked_at")
      .where({ id: req.user.userId })
      .first();

    if (!user || user.role !== "admin") {
      res.status(403).json({
        error: "Acesso negado",
        message: "Esta ação requer privilégios de administrador",
      });
      return;
    }

    if (user.blocked_at) {
      res.status(403).json({
        error: "Conta bloqueada",
        message: "Esta conta administrativa está bloqueada",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Erro ao verificar privilégios de admin:", error);
    res.status(500).json({
      error: "Erro no servidor",
      message: "Falha ao verificar permissões",
    });
  }
};
