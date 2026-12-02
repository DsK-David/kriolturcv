import { pushNotificationService } from "../../services/PushNotificationService";
import type { AuthRepository } from "./AuthRepository";

export class InvalidPushTokenError extends Error {}

export class UpdatePushTokenUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: { userId: number; expoPushToken: string }): Promise<void> {
    if (!pushNotificationService.isValidPushToken(input.expoPushToken)) {
      throw new InvalidPushTokenError();
    }
    await this.repository.updatePushToken(input.userId, input.expoPushToken);
  }
}
