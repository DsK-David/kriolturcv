import type { ProfileRepository } from "./ProfileRepository";
import type { UpdateProfileInput } from "./profile.types";

export class NoFieldsToUpdateError extends Error {}

export class UpdateProfileUseCase {
  constructor(private readonly repository: ProfileRepository) {}

  async execute(userId: number, input: UpdateProfileInput) {
    if (!input.name && !input.phone && !input.avatarUrl) {
      throw new NoFieldsToUpdateError();
    }

    await this.repository.updateAccount(userId, input);

    const updated = await this.repository.findAccountById(userId);
    return {
      id: updated!.id,
      email: updated!.email,
      phone: updated!.phone,
      name: updated!.name,
      avatar: updated!.avatar_url,
    };
  }
}
