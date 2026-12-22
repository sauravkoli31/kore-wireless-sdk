import type { ApiClient, ClientList, CreateClientRequest, CreatedClient, ListClientsOptions } from '../types/client';
import { buildQuery, toSnakeCase } from '../utils/query';
import type { PingResponse } from '../types/responses';
import { BaseApi } from './baseApi';
import type { KoreClient } from './koreClient';
import { RateLimiter, type RateLimitOptions } from '../utils/rateLimiter';

export class ClientApi extends BaseApi {
  protected basePath = '/v1';
  protected baseURL = 'https://client.api.korewireless.com';

  constructor(client: KoreClient, rateLimit?: RateLimitOptions) {
    super(client, new RateLimiter(rateLimit));
  }

  /**
   * Get ping status to check API health
   * @returns Promise containing the ping response
   */
  async getPingStatus(): Promise<PingResponse> {
    return this.get<PingResponse>('/ping');
  }

  /**
   * List API clients (credentials)
   */
  async listClients(options: ListClientsOptions = {}): Promise<ClientList> {
    return this.get('/clients', buildQuery(options, toSnakeCase));
  }

  /**
   * Get an API client
   */
  async getClient(clientId: string): Promise<{ client: ApiClient }> {
    return this.get(`/clients/${encodeURIComponent(clientId)}`);
  }

  /**
   * Create an API client. The response includes its secret.
   * Only retried when rate limited, so it is not created twice.
   */
  async createClient(request: CreateClientRequest): Promise<CreatedClient> {
    return this.post('/clients', { ...request }, { bodyFormat: 'json', retryOnlyWhenRateLimited: true });
  }
}
