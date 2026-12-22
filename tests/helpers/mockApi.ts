import { vi } from 'vitest';
import { KoreClient, type KoreClientOptions } from '../../src';

export const CLIENT_ID = 'test-client-id-0001';
export const CLIENT_SECRET = 'test-client-secret-000000000000000001';

const TOKEN_URL = 'https://api.korewireless.com/api-services/v1/auth/token';
const DEVELOPER_TOKEN_URL = 'https://api.korewireless.com/Api/api/token';
const REQUEST_TIMEOUT = 30000;

export const DEVELOPER_CREDENTIALS = { clientId: 'portal-client', clientSecret: 'portal-secret' };

export interface RecordedCall {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

type Reply = () => Response | Promise<Response>;

export function json(status: number, body: unknown = {}, headers: Record<string, string> = {}): Reply {
  return () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json', ...headers }
    });
}

export function empty(status: number): Reply {
  return () => new Response(null, { status });
}

export const networkFailure: Reply = () => {
  throw new TypeError('fetch failed');
};

export const tokenReply = (token = 'test-token', expiresIn = 3600): Reply =>
  json(200, { access_token: token, expires_in: expiresIn, token_type: 'Bearer' });

/**
 * Replaces fetch so no test can reach the network. Queued replies are used in
 * order and the last one repeats. Token requests are recorded separately.
 */
export class MockApi {
  readonly calls: RecordedCall[] = [];
  readonly tokenCalls: RecordedCall[] = [];
  readonly developerTokenCalls: RecordedCall[] = [];
  private replies: Reply[] = [];
  private tokenReplies: Reply[] = [tokenReply()];
  private developerTokenReplies: Reply[] = [tokenReply()];

  constructor() {
    (globalThis as any).fetch = async (url: string, init: any = {}): Promise<Response> => {
      const call: RecordedCall = {
        method: init.method,
        url,
        headers: init.headers,
        body: init.body?.toString()
      };
      const [calls, queue] =
        url === TOKEN_URL ? [this.tokenCalls, this.tokenReplies]
        : url === DEVELOPER_TOKEN_URL ? [this.developerTokenCalls, this.developerTokenReplies]
        : [this.calls, this.replies];
      calls.push(call);
      const reply = queue.length > 1 ? queue.shift() : queue[0];
      if (!reply) throw new Error(`No mock reply for ${init.method} ${url}`);
      return reply();
    };
  }

  reply(...replies: Reply[]): this {
    this.replies = replies;
    return this;
  }

  replyToken(...replies: Reply[]): this {
    this.tokenReplies = replies;
    return this;
  }

  replyDeveloperToken(...replies: Reply[]): this {
    this.developerTokenReplies = replies;
    return this;
  }
}

export function createClient(options?: KoreClientOptions): KoreClient {
  return new KoreClient(CLIENT_ID, CLIENT_SECRET, options);
}

export function createDeveloperClient(): KoreClient {
  return new KoreClient(CLIENT_ID, CLIENT_SECRET, { developerPortal: DEVELOPER_CREDENTIALS });
}

/** Runs backoff and rate-limit waits immediately, leaving request timeouts alone. */
export function skipDelays(): void {
  const realSetTimeout = globalThis.setTimeout;
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms = 0) =>
    realSetTimeout(fn, ms >= REQUEST_TIMEOUT ? ms : 0)) as any);
}

export function silenceConsole(): void {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
}
