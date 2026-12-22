import type { CustomHeaders } from '../types/wireless';
import { RateLimiter, type RateLimitOptions } from '../utils/rateLimiter';
import { BaseApi } from './baseApi';
import type { DeveloperPortalAuth } from './developerPortalAuth';
import type { KoreClient } from './koreClient';

/**
 * Base for APIs that use the Developer portal login and JSON bodies
 * @internal
 */
export abstract class DeveloperPortalApi extends BaseApi {
  protected basePath = '/v1';
  readonly #auth: DeveloperPortalAuth;

  constructor(client: KoreClient, auth: DeveloperPortalAuth, rateLimit?: RateLimitOptions) {
    super(client, new RateLimiter(rateLimit));
    this.#auth = auth;
  }

  protected getAuthHeaders(): Promise<CustomHeaders> {
    return this.#auth.getHeaders();
  }

  /** Sends a change. POSTs are only retried when rate limited, so they are not applied twice. */
  protected send<T>(method: 'POST' | 'PUT', path: string, body: object, params?: URLSearchParams): Promise<T> {
    return this.request<T>({
      method,
      path,
      params,
      body: body as Record<string, unknown> | unknown[],
      bodyFormat: 'json',
      expectedStatus: [200, 201, 202],
      retryOnlyWhenRateLimited: method === 'POST'
    });
  }
}
