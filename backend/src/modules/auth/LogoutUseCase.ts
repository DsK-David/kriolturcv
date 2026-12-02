import { TokenService } from "../../services/TokenService";
import type { AuthRepository } from "./AuthRepository";

export class LogoutUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(refreshToken: string | undefined): Promise<void> {
    if (refreshToken) {
      const tokenHash = TokenService.hashToken(refreshToken);
      await this.repository.revokeRefreshTokenByHash(tokenHash);
    }
  }
}
