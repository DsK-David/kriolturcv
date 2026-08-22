/**
 * Configuração central de CORS — compartilhada entre o middleware Express
 * (REST) e o Socket.IO (chat).
 *
 * Regras:
 *   1. NUNCA usar `origin: "*"` combinado com `credentials: true` (permitiria
 *      que qualquer site abrisse conexões e sequestrasse sessões/eventos).
 *   2. Em produção, `CORS_ORIGIN` é OBRIGATÓRIO (fail-fast no boot): a lista
 *      deve conter exatamente as origens confiáveis (admin web, etc.).
 *   3. Em desenvolvimento, sem `CORS_ORIGIN`, caímos nas origens locais
 *      conhecidas (Metro/Expo web e Vite do admin).
 *
 * Clientes nativos (React Native / mobile) não enviam cabeçalho `Origin`, por
 * isso continuam autenticando normalmente mesmo com a lista restrita.
 */

/** Origens usadas em desenvolvimento quando CORS_ORIGIN não é definido. */
const DEFAULT_DEV_ORIGINS: ReadonlyArray<string> = [
  "http://localhost:8081", // Expo (Metro bundler)
  "http://localhost:19006", // Expo Go (web)
  "http://localhost:5173", // Admin (Vite)
];

/**
 * Retorna a lista de origens permitidas.
 * Se `CORS_ORIGIN` estiver definido, usa-o (lista separada por vírgula);
 * caso contrário, retorna as origens locais de desenvolvimento.
 */
export function getAllowedOrigins(): string[] {
  const raw = process.env.CORS_ORIGIN;

  if (!raw) {
    return [...DEFAULT_DEV_ORIGINS];
  }

  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

/**
 * Configuração pronta para o middleware `cors` do Express e para o Socket.IO.
 * `credentials: true` é seguro aqui porque nunca combinamos com wildcard.
 */
export function getCorsConfig(): { origin: string[]; credentials: boolean } {
  return {
    origin: getAllowedOrigins(),
    credentials: true,
  };
}

/**
 * Garante que, em produção, `CORS_ORIGIN` esteja definido explicitamente.
 * Deve ser chamado no boot, antes de iniciar o servidor.
 */
export function assertCorsConfiguredForProduction(env: string): void {
  if (env === "production" && !process.env.CORS_ORIGIN) {
    throw new Error(
      "CORS_ORIGIN é obrigatório em produção. Defina a lista de origens " +
        "confiáveis separadas por vírgula (ex.: https://admin.krioltur.com)."
    );
  }
}
