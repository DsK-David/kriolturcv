import type { ProfileRepository } from "./ProfileRepository";

export class UserNotFoundError extends Error {}

export class GetProfileUseCase {
  constructor(private readonly repository: ProfileRepository) {}

  async execute(userId: number) {
    const user = await this.repository.findAccountById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }

    const stats = await this.repository.findStatsByUserId(userId);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        avatar: user.avatar_url,
        emailVerified: !!user.email_verified_at,
        phoneVerified: !!user.phone_verified_at,
      },
      profile: {
        memberSince: stats?.member_since || "Recente",
        placesVisited: stats?.places_visited || 0,
        favoriteCount: stats?.favorite_count || 0,
        reviewsCount: stats?.reviews_count || 0,
      },
    };
  }
}
