import http from "http";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { config } from "./config";
import { assertCorsConfiguredForProduction, getCorsConfig } from "./config/cors";
import { globalRateLimiter } from "./middleware/rateLimiter";
import routes from "./routes";
import { ChatSocketService } from "./services/ChatSocketService";

const app = express();

// Middleware de segurança
app.use(helmet());

// CORS: lista explícita de origens — nunca "*" com credentials (ver config/cors).
assertCorsConfiguredForProduction(config.env);
app.use(cors(getCorsConfig()));

// Logging
app.use(morgan(config.env === "development" ? "dev" : "combined"));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting global
app.use(globalRateLimiter);

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use(config.apiPrefix, routes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: "Rota não encontrada",
    message: "A rota solicitada não existe",
  });
});

// Error handler (precisa dos 4 parâmetros — é o que faz o Express reconhecer como error handler)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Erro não tratado:", err);
  res.status(500).json({
    error: "Erro interno do servidor",
    message: config.env === "development" ? err.message : "Algo deu errado",
  });
});

// Iniciar servidor HTTP com Socket.IO
const PORT = config.port;
const httpServer = http.createServer(app);

ChatSocketService.init(httpServer);

httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(
    `📍 API disponível em http://localhost:${PORT}${config.apiPrefix}`
  );
  console.log(`🌍 Ambiente: ${config.env}`);
});

export default app;
