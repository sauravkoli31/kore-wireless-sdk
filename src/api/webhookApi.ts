import { BaseApi } from './baseApi';
import type { KoreClient } from './koreClient';
import { RateLimiter, type RateLimitOptions } from '../utils/rateLimiter';
import type { CreateSecretRequest, ModifySecretRequest, SecretCreated, SecretResponse, PaginatedSecretResponse } from '../types/webhook';

export class WebhookApi extends BaseApi {
  protected basePath = '/v1';
  protected baseURL = 'https://webhook.api.korewireless.com';

  constructor(client: KoreClient, rateLimit?: RateLimitOptions) {
    super(client, new RateLimiter(rateLimit));
  }

  /**
   * Create a new secret
   */
  async createSecret(request: CreateSecretRequest): Promise<SecretCreated> {
    const body: Record<string, unknown> = {
      Name: request.Name
    };

    return this.request({
      method: 'POST',
      path: '/secrets',
      body,
      bodyFormat: 'json',
      expectedStatus: [201],
      retryOnlyWhenRateLimited: true
    });
  }

  /**
   * Modify an existing secret
   */
  async modifySecret(id: string, request: ModifySecretRequest): Promise<SecretResponse> {
    const body: Record<string, unknown> = {};
    if (request.Name !== undefined) body.Name = request.Name;
    if (request.Status !== undefined) body.Status = request.Status;

    return this.request({
      method: 'PATCH',
      path: `/secrets/${id}`,
      body,
      bodyFormat: 'json',
      expectedStatus: [200]
    });
  }

  /**
   * List all secrets
   */
  async listSecrets(
    pageSize?: number,
    pageNumber?: number,
    status?: SecretResponse['status']
  ): Promise<PaginatedSecretResponse> {
    const params = new URLSearchParams();
    if (pageSize) params.append('page_size', pageSize.toString());
    if (pageNumber) params.append('page_number', pageNumber.toString());
    if (status) params.append('status', status);
    
    return this.request({
      method: 'GET',
      path: '/secrets',
      params,
      expectedStatus: [200]
    });
  }
} 