/**
 * Stops hammering a provider that is clearly down: after `failureThreshold`
 * consecutive failures it "opens" and rejects calls instantly for `resetMs`,
 * then lets one call through (half-open) to test the water. Clock injected
 * so it can be tested without waiting.
 */
export class CircuitBreakerOpenError extends Error {
  constructor() {
    super("Circuit breaker aberto");
  }
}

export class CircuitBreaker {
  private failures = 0;
  private openedAt: number | null = null;

  constructor(
    private readonly failureThreshold = 3,
    private readonly resetMs = 30_000,
    private readonly now: () => number = Date.now
  ) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.openedAt !== null) {
      if (this.now() - this.openedAt < this.resetMs) {
        throw new CircuitBreakerOpenError();
      }
      // Half-open: allow one trial call. A failure re-opens immediately.
      this.openedAt = null;
      this.failures = this.failureThreshold - 1;
    }

    try {
      const result = await fn();
      this.failures = 0;
      return result;
    } catch (error) {
      this.failures += 1;
      if (this.failures >= this.failureThreshold) {
        this.openedAt = this.now();
      }
      throw error;
    }
  }
}
