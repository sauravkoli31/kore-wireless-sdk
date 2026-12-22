/** Longest Retry-After to wait for, in seconds. Beyond this the error is returned instead. */
const MAX_RETRY_AFTER = 60;

export interface RetryOptions {
  maxRetries?: number;
  retryDelay?: number;
  // biome-ignore lint/suspicious/noExplicitAny: callers read fields such as status from any thrown value
  shouldRetry?: (error: any) => boolean;
}

/**
 * Runs a function again when it fails. Waits longer each time, with some randomness so that
 * clients do not all retry together, and at least as long as the error's `retryAfter` asks.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    shouldRetry = (error) => {
      return error.status >= 500 || error.status === 429;
    }
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const retryAfter = (error as { retryAfter?: number } | undefined)?.retryAfter ?? 0;

      if (!shouldRetry(error) || attempt === maxRetries - 1 || retryAfter > MAX_RETRY_AFTER) {
        throw error;
      }

      const backoff = retryDelay * 2 ** attempt;
      const jitter = Math.random() * backoff * 0.5;
      await new Promise(resolve =>
        setTimeout(resolve, Math.max(backoff, retryAfter * 1000) + jitter)
      );
    }
  }

  throw lastError;
}

/**
 * Reads how many seconds a busy server asks to wait. Retry-After is a number of seconds or a date.
 */
export function readRetryAfter(response: Response): number | undefined {
  const value = response.headers.get('Retry-After')?.trim();
  if (!value || (response.status !== 429 && response.status !== 503)) {
    return undefined;
  }
  if (/^\d+$/.test(value)) {
    return Number(value);
  }
  const date = /[a-z]/i.test(value) ? Date.parse(value) : Number.NaN;
  return Number.isNaN(date) ? undefined : Math.max(0, Math.ceil((date - Date.now()) / 1000));
}
