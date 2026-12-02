import http from "http";
import { config } from "./config";
import app from "./app";
import { ChatSocketService } from "./services/ChatSocketService";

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
