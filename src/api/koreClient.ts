import type { TokenResponse } from '../types/responses';
import { TokenApi } from './tokenApi';
import { WirelessApi } from './wirelessApi';
import { ClientApi } from './clientApi';
import { WebhookApi } from './webhookApi';
import { SuperSimApi } from './supersimApi';
import { IamApi } from './iamApi';
import { SmsApi } from './smsApi';
import { ConnectivityProApi } from './connectivityProApi';
import { DeveloperPortalAuth, type DeveloperPortalCredentials } from './developerPortalAuth';
import { Logger } from '../utils/logger';
import type { RateLimitOptions } from '../utils/rateLimiter';

export interface KoreClientOptions {
  /** Developer portal credentials, only needed for SMS and ConnectivityPro */
  developerPortal?: DeveloperPortalCredentials;
  /**
   * Limits for each API. By default each starts up to 10 requests per second, with up to 10 in
   * progress at the same time, or 1 for `wirelessApi`.
   */
  rateLimits?: Partial<Record<
    'wirelessApi' | 'clientApi' | 'webhook' | 'superSim' | 'iam' | 'sms' | 'connectivityPro',
    RateLimitOptions
  >>;
}

/**
 * Main client for interacting with KORE Wireless APIs
 * @public
 */
export class KoreClient {
  private readonly _clientId!: string;
  private readonly _clientSecret!: string;
  #tokenData?: TokenResponse;
  #tokenExpiryTime?: Date;
  private readonly tokenApi: TokenApi;
  #tokenRefreshPromise?: Promise<void>;

  /**
   * API instances for different KORE services
   * @public
   */
  public readonly wirelessApi: WirelessApi;
  public readonly clientApi: ClientApi;
  public readonly webhook: WebhookApi;
  public readonly superSim: SuperSimApi;
  public readonly iam: IamApi;
  /** Needs `developerPortal` credentials */
  public readonly sms: SmsApi;
  /** Needs `developerPortal` credentials */
  public readonly connectivityPro: ConnectivityProApi;
  readonly #developerPortalAuth: DeveloperPortalAuth;

  private static validateCredentials(clientId: string, clientSecret: string): void {
    if (!clientId?.trim()) {
      throw new Error('Client ID is required');
    }
    if (!clientSecret?.trim()) {
      throw new Error('Client Secret is required');
    }
    
    // Validate credential format
    if (!/^[A-Za-z0-9_-]{16,}$/.test(clientId)) {
      throw new Error('Invalid Client ID format');
    }
    if (!/^[A-Za-z0-9_-]{32,}$/.test(clientSecret)) {
      throw new Error('Invalid Client Secret format');
    }
  }

  /**
   * Creates a new KORE Wireless API client
   * @param clientId - Your KORE client ID
   * @param clientSecret - Your KORE client secret
   * @param options.developerPortal - Separate credentials for SMS and ConnectivityPro
   * @param options.rateLimits - Limits for each API
   * @throws {Error} If clientId or clientSecret are invalid
   */
  constructor(
    clientId: string, 
    clientSecret: string,
    options: KoreClientOptions = {}
  ) {
    KoreClient.validateCredentials(clientId, clientSecret);
    
    Object.defineProperties(this, {
      _clientId: {
        value: clientId,
        writable: false,
        // dispose() redefines this to clear it
        configurable: true,
        enumerable: false
      },
      _clientSecret: {
        value: clientSecret,
        writable: false,
        configurable: true,
        enumerable: false
      }
    });

    this.tokenApi = new TokenApi();
    const { rateLimits = {} } = options;
    const wirelessLimits = rateLimits.wirelessApi;
    this.wirelessApi = new WirelessApi(this, wirelessLimits?.requestsPerSecond, {}, wirelessLimits?.maxConcurrent);
    this.clientApi = new ClientApi(this, rateLimits.clientApi);
    this.webhook = new WebhookApi(this, rateLimits.webhook);
    this.superSim = new SuperSimApi(this, rateLimits.superSim);
    this.iam = new IamApi(this, rateLimits.iam);
    this.#developerPortalAuth = new DeveloperPortalAuth(options.developerPortal);
    this.sms = new SmsApi(this, this.#developerPortalAuth, rateLimits.sms);
    this.connectivityPro = new ConnectivityProApi(this, this.#developerPortalAuth, rateLimits.connectivityPro);
  }

  // Protected getters for credentials
  protected get clientId(): string {
    return this._clientId;
  }

  protected get clientSecret(): string {
    return this._clientSecret;
  }

  /**
   * Gets a valid authentication token
   * @internal
   */
  async getValidToken(): Promise<string> {
    if (this.#tokenRefreshPromise) {
      await this.#tokenRefreshPromise;
    }
    
    if (!this.#tokenData || this.isTokenExpired()) {
      await this.refreshToken();
    }
    
    // biome-ignore lint/style/noNonNullAssertion: refreshToken sets the token or throws
    return this.#tokenData!.access_token;
  }

  private isTokenExpired(): boolean {
    const bufferTime = 5 * 60 * 1000;
    return !this.#tokenExpiryTime || 
           (this.#tokenExpiryTime.getTime() - bufferTime) <= Date.now();
  }

  private async refreshToken(): Promise<void> {
    if (this.#tokenRefreshPromise) {
      return this.#tokenRefreshPromise;
    }

    this.#tokenRefreshPromise = (async () => {
      try {
        Logger.debug('Refreshing access token...');
        this.#tokenData = await this.tokenApi.getToken(this.clientId, this.clientSecret);
        this.#tokenExpiryTime = new Date(Date.now() + (this.#tokenData.expires_in - 300) * 1000);
        Logger.debug('Token refreshed successfully');
      } catch (error) {
        this.#tokenData = undefined;
        this.#tokenExpiryTime = undefined;
        Logger.error('Token refresh failed:', error as Error);
        throw error;
      } finally {
        this.#tokenRefreshPromise = undefined;
      }
    })();

    return this.#tokenRefreshPromise;
  }

  /**
   * Safely dispose of the client instance
   * @public
   */
  dispose(): void {
    this.#developerPortalAuth.clear();
    this.#tokenData = undefined;
    this.#tokenExpiryTime = undefined;
    
    // Clear any sensitive data
    Object.defineProperties(this, {
      _clientId: { value: '' },
      _clientSecret: { value: '' }
    });
  }
} 