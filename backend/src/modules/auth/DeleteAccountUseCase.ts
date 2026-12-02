import type { AuthRepository } from "./AuthRepository";

export class UserNotFoundError extends Error {}

/**
 * Deletes the authenticated user's account permanently. Related tables
 * (favorites, refresh_tokens, subscriptions, etc.) have `onDelete CASCADE`
 * on their `user_id` FK, so they're cleaned up automatically.
 */
export class DeleteAccountUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(userId: number): Promise<void> {
    const deletedCount = await this.repository.deleteUser(userId);
    if (deletedCount === 0) {
      throw new UserNotFoundError();
    }
  }
}
