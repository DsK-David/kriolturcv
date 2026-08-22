import { Request, Response, NextFunction } from "express";
import { config } from "../config";

// Gate leve para endpoints públicos (sem JWT) que expõem só agregados não
// sensíveis (contagens). Não é uma barreira contra um atacante decidido —
// a chave viaja no bundle do frontend — só evita scraping casual/acidental.
export const requireApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const key = req.header("x-api-key");

  if (!key || key !== config.publicApi.statsKey) {
    res.status(401).json({
      error: "Não autorizado",
      message: "Chave de API inválida ou ausente",
    });
    return;
  }

  next();
};
