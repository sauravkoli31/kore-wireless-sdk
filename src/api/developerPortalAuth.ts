import type { CustomHeaders } from '../types/wireless';
import { TokenApi } from './tokenApi';

/**
 * Credentials from KORE's Developer portal, for SMS and ConnectivityPro.
 * Give a client ID and secret, an API key, or both.
 * @public
 */
export interface DeveloperPortalCredentials {
  clientId?: string;
  clientSecret?: string;
  apiKey?: string;
}

/**
 * Signs in to the Developer portal, separately from the main KORE login
 * @internal
 */
export class DeveloperPortalAuth {
  readonly #tokenApi = new TokenApi('https://api.korewireless.com', '/Api/api/token');
  #credentials?: DeveloperPortalCredentials;
  #token?: { value: string; refreshAt: number };
  #pendingToken?: Promise<string>;

  constructor(credentials?: DeveloperPortalCredentials) {
    if (credentials) {
      const { clientId, clientSecret, apiKey } = credentials;
      if (Boolean(clientId) !== Boolean(clientSecret)) {
        throw new Error('Developer portal credentials need both clientId and clientSecret');
      }
      if (!clientId && !apiKey) {
        throw new Error('Developer portal credentials need a clientId and clientSecret, or an apiKey');
      }
    }
    this.#credentials = credentials && { ...credentials };
  }

  async getHeaders(): Promise<CustomHeaders> {
    if (!this.#credentials) {
      throw new Error(
        'SMS and ConnectivityPro need Developer portal credentials. Pass them as developerPortal when creating KoreClient'
      );
    }
    const { clientId, clientSecret, apiKey } = this.#credentials;
    const headers: CustomHeaders = {};
    if (apiKey) {
      headers['x-api-key'] = apiKey;
    }
    if (clientId && clientSecret) {
      headers.Authorization = `Bearer ${await this.getToken(clientId, clientSecret)}`;
    }
    return headers;
  }

  clear(): void {
    this.#credentials = undefined;
    this.#token = undefined;
  }

  private async getToken(clientId: string, clientSecret: string): Promise<string> {
    if (this.#token && Date.now() < this.#token.refreshAt) {
      return this.#token.value;
    }
    this.#pendingToken ??= this.fetchToken(clientId, clientSecret).finally(() => {
      this.#pendingToken = undefined;
    });
    return this.#pendingToken;
  }

  private async fetchToken(clientId: string, clientSecret: string): Promise<string> {
    const { access_token, expires_in } = await this.#tokenApi.getToken(clientId, clientSecret);
    // Refresh with a tenth of the lifetime left
    this.#token = { value: access_token, refreshAt: Date.now() + expires_in * 900 };
    return access_token;
  }
}
