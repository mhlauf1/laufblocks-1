type RateLimitEntry = {
  timestamps: number[];
};

/**
 * In-memory sliding window rate limiter.
 * Appropriate for single-process deployments at current scale.
 */
class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Returns true if the request is allowed, false if rate-limited.
   */
  check(key: string): boolean {
    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry) {
      this.store.set(key, { timestamps: [now] });
      return true;
    }

    // Prune timestamps outside the window
    entry.timestamps = entry.timestamps.filter(
      (ts) => now - ts < this.windowMs
    );

    if (entry.timestamps.length >= this.maxRequests) {
      return false;
    }

    entry.timestamps.push(now);
    return true;
  }

  /**
   * Periodically clean up stale entries to prevent memory leaks.
   * Call from a setInterval in long-running processes.
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      entry.timestamps = entry.timestamps.filter(
        (ts) => now - ts < this.windowMs
      );
      if (entry.timestamps.length === 0) {
        this.store.delete(key);
      }
    }
  }
}

/** 10 downloads per user per hour */
export const downloadLimiter = new RateLimiter(10, 60 * 60 * 1000);

/** 5 checkout attempts per user per minute */
export const checkoutLimiter = new RateLimiter(5, 60 * 1000);
