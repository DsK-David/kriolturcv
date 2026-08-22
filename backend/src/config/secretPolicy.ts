/**
 * Política de segredos do backend.
 *
 * Garante que os segredos de assinatura JWT tenham entropia suficiente e
 * nunca sejam placeholders com valor conhecido. Um token JWT assinado com um
 * segredo fraco ou divulgado permite FORJAR tokens e assumir qualquer conta
 * (incluindo admin) sem senha — por isso a inicialização falha (fail-fast)
 * em vez de subir o servidor com um segredo inseguro.
 *
 * Regras aplicadas (independentes do ambiente):
 *   1. O segredo deve existir (não pode estar vazio).
 *   2. Deve ter no mínimo `MIN_SECRET_LENGTH` caracteres.
 *   3. Não pode ser um placeholder conhecido nem seguir padrões de exemplo.
 *   4. Access e refresh secrets devem ser distintos (defesa em profundidade).
 *
 * Para gerar segredos fortes: `npm run secrets` (backend).
 */

const MIN_SECRET_LENGTH = 32;

/** Valores sabidamente fracos (hardcoded/example). */
const KNOWN_WEAK_SECRETS: ReadonlySet<string> = new Set([
  "change-this-secret",
  "change-this-refresh-secret",
  "change-this-public-stats-key",
  "secret",
  "changeme",
  "password",
  "dskdavid",
  "dskdavid2513",
  "dskdav",
  "1234567890",
]);

/** Padrões que indicam placeholder de exemplo/tutorial. */
const WEAK_PATTERNS: ReadonlyArray<RegExp> = [
  /change-this/i,
  /^your[-_]/i,
  /^change\s*me/i,
  /^example[-_]/i,
];

export interface SecretPolicyOptions {
  /** Rótulo usado nas mensagens de erro (ex.: "JWT_SECRET"). */
  name: string;
  /** Nome do segredo "irmão" que não pode ser igual a este. */
  siblingName?: string;
  /** Valor do segredo "irmão" para comparação de igualdade. */
  siblingValue?: string;
}

/**
 * Valida um segredo e retorna a mensagem de erro, ou `null` se for forte.
 * Função pura — fácil de testar e reutilizar.
 */
export function validateSecretStrength(
  value: string,
  options: SecretPolicyOptions
): string | null {
  if (!value || value.length === 0) {
    return `${options.name} é obrigatório (defina no .env ou no ambiente).`;
  }

  if (value.length < MIN_SECRET_LENGTH) {
    return `${options.name} deve ter pelo menos ${MIN_SECRET_LENGTH} caracteres ` +
      `(atual: ${value.length}). Gere um com: npm run secrets.`;
  }

  if (KNOWN_WEAK_SECRETS.has(value)) {
    return `${options.name} é um valor placeholder conhecido e NÃO pode ser usado.`;
  }

  if (WEAK_PATTERNS.some((pattern) => pattern.test(value))) {
    return `${options.name} parece um placeholder. Gere um segredo real com: npm run secrets.`;
  }

  if (
    options.siblingName &&
    options.siblingValue !== undefined &&
    value === options.siblingValue
  ) {
    return `${options.name} e ${options.siblingName} devem ser diferentes.`;
  }

  return null;
}

/**
 * Valida os dois segredos JWT e lança um `Error` descritivo se qualquer um
 * falhar. Deve ser chamado no boot, ANTES de criar o servidor.
 */
export function assertStrongJwtSecrets(
  accessSecret: string,
  refreshSecret: string
): void {
  const failures: string[] = [];

  const accessError = validateSecretStrength(accessSecret, {
    name: "JWT_SECRET",
    siblingName: "JWT_REFRESH_SECRET",
    siblingValue: refreshSecret,
  });
  if (accessError) failures.push(`  - ${accessError}`);

  const refreshError = validateSecretStrength(refreshSecret, {
    name: "JWT_REFRESH_SECRET",
    siblingName: "JWT_SECRET",
    siblingValue: accessSecret,
  });
  if (refreshError) failures.push(`  - ${refreshError}`);

  if (failures.length > 0) {
    throw new Error(
      "Configuração de segurança inválida:\n" +
        failures.join("\n") +
        "\n\nGere segredos fortes com: cd backend && npm run secrets"
    );
  }
}
