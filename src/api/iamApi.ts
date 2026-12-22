import type { CreateAccountRequest, IamAccount, PlatformMapping } from '../types/iam';
import { RateLimiter, type RateLimitOptions } from '../utils/rateLimiter';
import { buildQuery, toSnakeCase } from '../utils/query';
import { BaseApi } from './baseApi';
import type { KoreClient } from './koreClient';

/** Accounts and child accounts */
export class IamApi extends BaseApi {
  protected basePath = '/v1';
  protected baseURL = 'https://iam.api.korewireless.com';

  constructor(client: KoreClient, rateLimit?: RateLimitOptions) {
    super(client, new RateLimiter(rateLimit));
  }

  /**
   * List accounts
   */
  async listAccounts(options: { accountId?: string } = {}): Promise<{ accounts: IamAccount[] }> {
    return this.get('/accounts', buildQuery(options, toSnakeCase));
  }

  /**
   * Create a child account. Only retried when rate limited, so it is not created twice.
   */
  async createAccount(request: CreateAccountRequest): Promise<IamAccount> {
    return this.post('/accounts', { ...request }, { bodyFormat: 'json', retryOnlyWhenRateLimited: true });
  }

  /**
   * List how KORE accounts map to accounts on earlier platforms, such as Twilio
   */
  async listPlatformAccountMappings(options: { accountId?: string } = {}): Promise<{ platforms: PlatformMapping[] }> {
    return this.get('/platform_account_mappings', buildQuery(options, toSnakeCase));
  }
}
