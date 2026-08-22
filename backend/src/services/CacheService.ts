const store = new Map<string, { data: unknown; expiresAt: number }>();

export class CacheService {
  static get<T>(key: string): T | null {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry.data as T;
  }

  static set<T>(key: string, data: T, ttlMs = 300_000): void {
    store.set(key, { data, expiresAt: Date.now() + ttlMs });
  }

  static invalidate(pattern?: string): void {
    if (!pattern) {
      store.clear();
      return;
    }
    for (const key of store.keys()) {
      if (key.startsWith(pattern)) store.delete(key);
    }
  }
}
