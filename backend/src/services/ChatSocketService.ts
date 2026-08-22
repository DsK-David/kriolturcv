import { Server as HTTPServer } from "http";
import { Server, Socket } from "socket.io";
import { TokenService } from "./TokenService";
import { db } from "../database/connection";
import { getAllowedOrigins, getCorsConfig } from "../config/cors";

interface AuthSocket extends Socket {
  userId?: number;
  userType?: "user" | "guide";
}

export class ChatSocketService {
  private static io: Server;

  static init(httpServer: HTTPServer): Server {
    this.io = new Server(httpServer, {
      // Mesma lista de origens permitidas do REST (config/cors) — nunca "*".
      // Clientes nativos não enviam Origin e continuam funcionando.
      cors: getCorsConfig(),
      pingInterval: 25000,
      pingTimeout: 20000,
    });

    /** Origens permitidas (mesma fonte do REST — config/cors). */
    const allowedOrigins = new Set(getAllowedOrigins());

    /**
     * Autenticação do socket: o JWT deve vir EXCLUSIVAMENTE em
     * `handshake.auth.token`. NUNCA aceitar o token via query string
     * (`handshake.query.token`), pois tokens em URL vazam para logs, proxies
     * e cabeçalho Referer — permitindo roubo de sessão.
     */
    this.io.use((socket: AuthSocket, next) => {
      /**
       * Bloqueio de CSWSH: o engine.io NÃO valida o Origin contra a allowlist
       * no upgrade WebSocket (browsers não aplicam same-origin a WebSockets,
       * então o servidor precisa rejeitar). Se o cliente enviou Origin
       * (navegador), ele precisa estar na allowlist; clientes nativos não
       * enviam Origin e passam normalmente.
       */
      const origin = socket.handshake.headers.origin;
      if (origin && !allowedOrigins.has(origin)) {
        return next(new Error("Origem não permitida"));
      }

      const token = socket.handshake.auth?.token;

      if (typeof token !== "string" || token.length === 0) {
        return next(new Error("Token não fornecido"));
      }

      try {
        const payload = TokenService.verifyAccessToken(token);
        socket.userId = payload.userId;
        socket.userType = "user";
        next();
      } catch {
        next(new Error("Token inválido"));
      }
    });

    this.io.on("connection", (socket: AuthSocket) => {
      console.log(`[Socket] User ${socket.userId} connected (${socket.id})`);

      socket.join(`user:${socket.userId}`);

      socket.on("join:conversation", async (conversationId: number, callback) => {
        const conversation = await db("chat_contacts")
          .where({ id: conversationId, user_id: socket.userId })
          .first();

        if (!conversation) {
          callback?.({ error: "Conversa não encontrada" });
          return;
        }

        socket.join(`conversation:${conversationId}`);
        callback?.({ success: true });
      });

      socket.on("leave:conversation", (conversationId: number) => {
        socket.leave(`conversation:${conversationId}`);
      });

      socket.on(
        "message:send",
        async (data: { conversationId: number; content: string }, callback) => {
          try {
            if (!data.content?.trim()) {
              callback?.({ error: "Conteúdo obrigatório" });
              return;
            }

            const conversation = await db("chat_contacts")
              .where({ id: data.conversationId, user_id: socket.userId })
              .first();

            if (!conversation) {
              callback?.({ error: "Conversa não encontrada" });
              return;
            }

            const [messageId] = await db("chat_messages").insert({
              conversation_id: data.conversationId,
              sender_id: socket.userId,
              sender_type: "user",
              content: data.content.trim(),
              message_type: "text",
              read: false,
              created_at: new Date(),
            });

            const message = await db("chat_messages")
              .where({ id: messageId })
              .first();

            const messagePayload = {
              id: String(message.id),
              chatId: String(message.conversation_id),
              senderId: String(message.sender_id),
              senderName: "Você",
              content: message.content,
              timestamp: message.created_at instanceof Date
                ? message.created_at.toISOString()
                : String(message.created_at),
              read: Boolean(message.read),
              type: "text" as const,
            };

            this.io.to(`conversation:${data.conversationId}`).emit("message:new", messagePayload);

            const guidePayload = {
              ...messagePayload,
              senderName: (socket as any).user?.name || "Usuário",
            };
            this.io.to(`guide:${conversation.guide_id}`).emit("message:new", guidePayload);

            callback?.({ data: messagePayload });
          } catch (error) {
            console.error("[Socket] Erro ao enviar mensagem:", error);
            callback?.({ error: "Erro ao enviar mensagem" });
          }
        }
      );

      socket.on(
        "message:mark-read",
        async (data: { conversationId: number }, callback) => {
          try {
            const conversation = await db("chat_contacts")
              .where({ id: data.conversationId, user_id: socket.userId })
              .first();

            if (!conversation) {
              callback?.({ error: "Conversa não encontrada" });
              return;
            }

            await db("chat_messages")
              .where({ conversation_id: data.conversationId, read: false })
              .whereNot("sender_id", socket.userId)
              .update({ read: true });

            this.io
              .to(`conversation:${data.conversationId}`)
              .emit("messages:read", { conversationId: data.conversationId, userId: socket.userId });

            callback?.({ success: true });
          } catch (error) {
            console.error("[Socket] Erro ao marcar como lido:", error);
            callback?.({ error: "Erro ao marcar como lido" });
          }
        }
      );

      socket.on(
        "typing:start",
        (data: { conversationId: number }) => {
          socket.to(`conversation:${data.conversationId}`).emit("typing:start", {
            conversationId: data.conversationId,
            userId: socket.userId,
          });
        }
      );

      socket.on(
        "typing:stop",
        (data: { conversationId: number }) => {
          socket.to(`conversation:${data.conversationId}`).emit("typing:stop", {
            conversationId: data.conversationId,
            userId: socket.userId,
          });
        }
      );

      socket.on("disconnect", () => {
        console.log(`[Socket] User ${socket.userId} disconnected (${socket.id})`);
      });
    });

    return this.io;
  }

  static getIO(): Server {
    return this.io;
  }
}
