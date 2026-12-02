/**
 * Retries `fn` once after a short delay before giving up — covers a
 * transient network blip, the most common cause of a single failed call,
 * without masking a provider that's genuinely down (still fails after both
 * attempts).
 */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 2, delayMs = 400): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}
