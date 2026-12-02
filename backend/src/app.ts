import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config";
import { assertCorsConfiguredForProduction, getCorsConfig } from "./config/cors";
import { globalRateLimiter } from "./middleware/rateLimiter";
import routes from "./routes";

// Express app only — no `listen()`, no Socket.IO. Split out from index.ts so
// tests (supertest) can exercise the API without binding a real port or
// spinning up the chat websocket server.
export function createApp() {
  const app = express();

  app.use(helmet());

  assertCorsConfiguredForProduction(config.env);
  app.use(cors(getCorsConfig()));

  app.use(morgan(config.env === "development" ? "dev" : "combined"));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(globalRateLimiter);

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  app.use(config.apiPrefix, routes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: "Rota não encontrada",
      message: "A rota solicitada não existe",
    });
  });

  // Precisa dos 4 parâmetros — é o que faz o Express reconhecer como error handler.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Erro não tratado:", err);
    res.status(500).json({
      error: "Erro interno do servidor",
      message: config.env === "development" ? err.message : "Algo deu errado",
    });
  });

  return app;
}

export const app = createApp();
export default app;
