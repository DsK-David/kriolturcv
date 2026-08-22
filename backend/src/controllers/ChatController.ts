import { Response } from "express";
import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

const PAGE_LIMIT = 50;

export class ChatController {
  static async getConversations(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      const conversations = await db("chat_contacts as cc")
        .leftJoin("chat_messages as cm", function () {
          this.on("cm.conversation_id", "=", "cc.id").andOn(
            "cm.created_at",
            "=",
            db.raw("(SELECT MAX(created_at) FROM chat_messages WHERE conversation_id = cc.id)")
          );
        })
        .leftJoin("users as u", "u.id", "cc.user_id")
        .select(
          "cc.id",
          "cc.guide_id",
          "cc.user_id",
          "cc.first_contact_at",
          "cm.content as last_message",
          "cm.created_at as last_message_at",
          "cm.sender_id as last_sender_id",
          db.raw(
            "(SELECT COUNT(*) FROM chat_messages WHERE conversation_id = cc.id AND sender_id != ? AND read = 0) as unread_count",
            [userId]
          )
        )
        .where("cc.user_id", userId)
        .orderBy("cm.created_at", "desc")
        .orderBy("cc.first_contact_at", "desc");

      const guideIds = conversations.map((c) => c.guide_id).filter(Boolean);
      const guides = await db("guides")
        .select("id", "name", "avatar")
        .whereIn("id", guideIds);

      const guideMap = new Map(guides.map((g) => [g.id, g]));

      const result = conversations.map((c) => {
        const guide = guideMap.get(c.guide_id) || { name: "Guia", avatar: "" };
        return {
          id: String(c.id),
          guideId: String(c.guide_id),
          guideName: guide.name,
          guideAvatar: guide.avatar,
          lastMessage: c.last_message || undefined,
          lastMessageTime: c.last_message_at?.toISOString?.() || c.last_message_at || undefined,
          unreadCount: Number(c.unread_count || 0),
          isOnline: false,
          messages: [],
        };
      });

      res.status(200).json({ data: result });
    } catch (error) {
      console.error("Erro ao listar conversas:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao listar conversas" });
    }
  }

  static async getConversation(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const conversationId = Number(req.params.id);

      const conversation = await db("chat_contacts")
        .where({ id: conversationId, user_id: userId })
        .first();

      if (!conversation) {
        res.status(404).json({ error: "Conversa não encontrada" });
        return;
      }

      const guide = await db("guides")
        .select("id", "name", "avatar")
        .where({ id: conversation.guide_id })
        .first();

      const messages = await db("chat_messages")
        .select("*")
        .where({ conversation_id: conversationId })
        .orderBy("created_at", "asc")
        .limit(PAGE_LIMIT);

      const unreadCount = await db("chat_messages")
        .where({ conversation_id: conversationId, read: false })
        .whereNot("sender_id", userId)
        .count("* as count")
        .first();

      res.status(200).json({
        data: {
          id: String(conversation.id),
          guideId: String(conversation.guide_id),
          guideName: guide?.name || "Guia",
          guideAvatar: guide?.avatar || "",
          isOnline: false,
          messages: messages.map((m) => ({
            id: String(m.id),
            chatId: String(m.conversation_id),
            senderId: String(m.sender_id),
            senderName: m.sender_id === userId ? "Você" : guide?.name || "Guia",
            senderAvatar: m.sender_id === userId ? undefined : guide?.avatar,
            content: m.content,
            timestamp: m.created_at instanceof Date ? m.created_at.toISOString() : String(m.created_at),
            read: Boolean(m.read),
            type: (m.message_type as "text" | "image" | "location") || "text",
          })),
          unreadCount: Number(unreadCount?.count || 0),
        },
      });
    } catch (error) {
      console.error("Erro ao buscar conversa:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao buscar conversa" });
    }
  }

  static async createOrGetConversation(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { guideId } = req.body;

      if (!guideId) {
        res.status(400).json({ error: "guideId é obrigatório" });
        return;
      }

      const guide = await db("guides").where({ id: guideId }).first();
      if (!guide) {
        res.status(404).json({ error: "Guia não encontrado" });
        return;
      }

      let conversation = await db("chat_contacts")
        .where({ user_id: userId, guide_id: guideId })
        .first();

      if (!conversation) {
        const [id] = await db("chat_contacts").insert({
          user_id: userId,
          guide_id: guideId,
          first_contact_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
        });
        conversation = await db("chat_contacts").where({ id }).first();
      }

      const messages = await db("chat_messages")
        .select("*")
        .where({ conversation_id: conversation.id })
        .orderBy("created_at", "asc")
        .limit(PAGE_LIMIT);

      res.status(200).json({
        data: {
          id: String(conversation.id),
          guideId: String(conversation.guide_id),
          guideName: guide.name,
          guideAvatar: guide.avatar,
          isOnline: false,
          messages: messages.map((m) => ({
            id: String(m.id),
            chatId: String(m.conversation_id),
            senderId: String(m.sender_id),
            senderName: m.sender_id === userId ? "Você" : guide.name,
            senderAvatar: m.sender_id === userId ? undefined : guide.avatar,
            content: m.content,
            timestamp: m.created_at instanceof Date ? m.created_at.toISOString() : String(m.created_at),
            read: Boolean(m.read),
            type: (m.message_type as "text" | "image" | "location") || "text",
          })),
          unreadCount: 0,
        },
      });
    } catch (error) {
      console.error("Erro ao criar/obter conversa:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao criar conversa" });
    }
  }

  static async sendMessage(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const conversationId = Number(req.params.id);
      const { content } = req.body;

      if (!content?.trim()) {
        res.status(400).json({ error: "Conteúdo da mensagem é obrigatório" });
        return;
      }

      const conversation = await db("chat_contacts")
        .where({ id: conversationId, user_id: userId })
        .first();

      if (!conversation) {
        res.status(404).json({ error: "Conversa não encontrada" });
        return;
      }

      const [messageId] = await db("chat_messages").insert({
        conversation_id: conversationId,
        sender_id: userId,
        sender_type: "user",
        content: content.trim(),
        message_type: "text",
        read: false,
        created_at: new Date(),
      });

      const message = await db("chat_messages").where({ id: messageId }).first();

      res.status(201).json({
        data: {
          id: String(message.id),
          chatId: String(message.conversation_id),
          senderId: String(message.sender_id),
          senderName: "Você",
          content: message.content,
          timestamp: message.created_at instanceof Date ? message.created_at.toISOString() : String(message.created_at),
          read: Boolean(message.read),
          type: "text",
        },
      });
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao enviar mensagem" });
    }
  }

  static async markAsRead(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const conversationId = Number(req.params.id);

      const conversation = await db("chat_contacts")
        .where({ id: conversationId, user_id: userId })
        .first();

      if (!conversation) {
        res.status(404).json({ error: "Conversa não encontrada" });
        return;
      }

      await db("chat_messages")
        .where({ conversation_id: conversationId, read: false })
        .whereNot("sender_id", userId)
        .update({ read: true });

      res.status(200).json({ message: "Mensagens marcadas como lidas" });
    } catch (error) {
      console.error("Erro ao marcar como lido:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao marcar como lido" });
    }
  }

  static async getUnreadCount(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      const result = await db("chat_messages as cm")
        .join("chat_contacts as cc", "cc.id", "cm.conversation_id")
        .where("cc.user_id", userId)
        .whereNot("cm.sender_id", userId)
        .where("cm.read", false)
        .count("* as count")
        .first();

      res.status(200).json({ data: { totalUnread: Number(result?.count || 0) } });
    } catch (error) {
      console.error("Erro ao contar não lidas:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao contar mensagens" });
    }
  }

  static async deleteConversation(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const conversationId = Number(req.params.id);

      const deleted = await db("chat_contacts")
        .where({ id: conversationId, user_id: userId })
        .del();

      if (!deleted) {
        res.status(404).json({ error: "Conversa não encontrada" });
        return;
      }

      res.status(200).json({ message: "Conversa deletada" });
    } catch (error) {
      console.error("Erro ao deletar conversa:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao deletar conversa" });
    }
  }
}
