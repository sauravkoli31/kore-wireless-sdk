/**
 * Limits for one API
 * @public
 */
export interface RateLimitOptions {
  /** Most requests to start per second */
  requestsPerSecond?: number;
  /** Most requests in progress at the same time */
  maxConcurrent?: number;
}

/**
 * Queues work so an API is not sent too many requests
 * @internal
 */
export class RateLimiter {
  private readonly queue: (() => Promise<void>)[] = [];
  private readonly minInterval: number;
  private readonly maxConcurrent: number;
  private processing = false;
  private active = 0;
  private lastStartTime = 0;

  constructor({ requestsPerSecond = 10, maxConcurrent = 10 }: RateLimitOptions = {}) {
    if (!(requestsPerSecond > 0)) {
      throw new Error('requestsPerSecond must be greater than 0');
    }
    if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
      throw new Error('maxConcurrent must be a whole number of at least 1');
    }
    this.minInterval = 1000 / requestsPerSecond;
    this.maxConcurrent = maxConcurrent;
  }

  /**
   * Runs a function when the limits allow it. Functions start in the order they were added.
   */
  add<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(() => fn().then(resolve, reject));
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0 && this.active < this.maxConcurrent) {
      const elapsed = Date.now() - this.lastStartTime;
      if (elapsed < this.minInterval) {
        await new Promise(resolve => setTimeout(resolve, this.minInterval - elapsed));
      }

      const task = this.queue.shift();
      if (task) {
        this.lastStartTime = Date.now();
        this.active++;
        task().finally(() => {
          this.active--;
          this.processQueue();
        });
      }
    }

    this.processing = false;
  }
}
