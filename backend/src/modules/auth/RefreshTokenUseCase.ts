import { TokenService } from "../../services/TokenService";
import type { AuthRepository } from "./AuthRepository";
import { issueTokens } from "./authFlows";

export class InvalidRefreshTokenError extends Error {}
export class RefreshTokenReuseDetectedError extends Error {}

export class RefreshTokenUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(refreshToken: string) {
    // Verificar assinatura/expiração do JWT antes de tocar no banco.
    try {
      TokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new InvalidRefreshTokenError();
    }

    const tokenHash = TokenService.hashToken(refreshToken);
    const storedToken = await this.repository.findRefreshTokenByHash(tokenHash);

    if (!storedToken || storedToken.expires_at <= new Date()) {
      throw new InvalidRefreshTokenError();
    }

    if (storedToken.revoked || storedToken.used_at) {
      // Reuso de um token já rotacionado/revogado — provável token roubado
      // ou reaproveitado em paralelo. Derruba todas as sessões do usuário
      // como resposta, mesmo padrão já usado no reset de senha.
      await this.repository.revokeAllRefreshTokensForUser(storedToken.user_id);
      throw new RefreshTokenReuseDetectedError();
    }

    const user = await this.repository.findById(storedToken.user_id);
    if (!user || user.blocked_at) {
      throw new InvalidRefreshTokenError();
    }

    // Rotação: o token atual só pode ser trocado uma vez.
    await this.repository.markRefreshTokenUsed(storedToken.id);

    return issueTokens(this.repository, user);
  }
}
