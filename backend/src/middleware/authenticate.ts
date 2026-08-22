import { Request, Response, NextFunction } from "express";
import { TokenService } from "../services/TokenService";
import { db } from "../database/connection";

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let userId: number;
  let email: string;

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        error: "Token não fornecido",
        message: "É necessário estar autenticado para acessar este recurso",
      });
      return;
    }

    const token = authHeader.substring(7);
    const payload = TokenService.verifyAccessToken(token);
    userId = payload.userId;
    email = payload.email;
  } catch (error) {
    res.status(401).json({
      error: "Token inválido",
      message: error instanceof Error ? error.message : "Falha na autenticação",
    });
    return;
  }

  // Consulta o banco em vez de confiar cegamente no payload do token — assim
  // bloquear/excluir um usuário tem efeito imediato, sem esperar o access
  // token expirar (mesmo padrão já usado em requireAdmin.ts).
  try {
    const user = await db("users")
      .select("id", "blocked_at")
      .where({ id: userId })
      .first();

    if (!user) {
      res.status(401).json({
        error: "Usuário não encontrado",
        message: "Esta conta não existe mais",
      });
      return;
    }

    if (user.blocked_at) {
      res.status(403).json({
        error: "Conta bloqueada",
        message: "Esta conta está bloqueada",
      });
      return;
    }

    req.user = { userId, email };
    next();
  } catch (error) {
    console.error("Erro ao verificar usuário autenticado:", error);
    res.status(500).json({
      error: "Erro no servidor",
      message: "Falha ao verificar autenticação",
    });
  }
};
