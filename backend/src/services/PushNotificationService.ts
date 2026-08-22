import { Expo, ExpoPushMessage, ExpoPushTicket } from "expo-server-sdk";
import { config } from "../config";

// accessToken só é usado pelo Expo pro recurso opcional "Enhanced Security"
// (FCM V1 com autenticação). Sem esse opt-in configurado no projeto Expo, o
// push funciona sem token nenhum — passar um valor vazio/placeholder faz o
// SDK tentar autenticar com um bearer token inválido e falha 100% dos envios.
const EXPO_ACCESS_TOKEN_PLACEHOLDER = "your-expo-access-token-here";

export class PushNotificationService {
  private expo: Expo;

  constructor() {
    const hasRealAccessToken =
      !!config.expo.accessToken &&
      config.expo.accessToken !== EXPO_ACCESS_TOKEN_PLACEHOLDER;

    this.expo = new Expo(
      hasRealAccessToken ? { accessToken: config.expo.accessToken } : {}
    );
  }

  async sendOTPNotification(pushToken: string, code: string): Promise<void> {
    if (!Expo.isExpoPushToken(pushToken)) {
      throw new Error("Token de push inválido");
    }

    const message: ExpoPushMessage = {
      to: pushToken,
      sound: "default",
      title: "Krioltur - Código de Verificação",
      body: `Seu código de verificação é: ${code}`,
      data: {
        type: "otp",
        code,
      },
      priority: "high",
      ttl: 300, // 5 minutos
    };

    try {
      const chunks = this.expo.chunkPushNotifications([message]);
      const tickets: ExpoPushTicket[] = [];

      for (const chunk of chunks) {
        const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      }

      // Verificar se houve erros
      for (const ticket of tickets) {
        if (ticket.status === "error") {
          console.error("Erro ao enviar push notification:", ticket.message);
          throw new Error(`Falha ao enviar notificação: ${ticket.message}`);
        }
      }
    } catch (error) {
      console.error("Erro ao enviar push notification:", error);
      throw new Error("Falha ao enviar notificação push");
    }
  }

  async sendWelcomeNotification(
    pushToken: string,
    userName: string
  ): Promise<void> {
    if (!Expo.isExpoPushToken(pushToken)) {
      return;
    }

    const message: ExpoPushMessage = {
      to: pushToken,
      sound: "default",
      title: "🇨🇻 Bem-vindo ao Krioltur!",
      body: `Olá ${userName}! Explore os melhores pontos turísticos de Cabo Verde.`,
      data: {
        type: "welcome",
      },
    };

    try {
      const chunks = this.expo.chunkPushNotifications([message]);
      for (const chunk of chunks) {
        await this.expo.sendPushNotificationsAsync(chunk);
      }
    } catch (error) {
      console.error("Erro ao enviar notificação de boas-vindas:", error);
    }
  }

  isValidPushToken(token: string): boolean {
    return Expo.isExpoPushToken(token);
  }
}

export const pushNotificationService = new PushNotificationService();
