import { jest } from '@jest/globals';
import { KoreClient } from '../../src';

export const CLIENT_ID = 'test-client-id-0001';
export const CLIENT_SECRET = 'test-client-secret-000000000000000001';

const TOKEN_URL = 'https://api.korewireless.com/api-services/v1/auth/token';
const REQUEST_TIMEOUT = 30000;

export interface RecordedCall {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

type Reply = () => Response;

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
  private replies: Reply[] = [];
  private tokenReplies: Reply[] = [tokenReply()];

  constructor() {
    (globalThis as any).fetch = async (url: string, init: any = {}): Promise<Response> => {
      const call: RecordedCall = {
        method: init.method,
        url,
        headers: init.headers,
        body: init.body?.toString()
      };
      const isToken = url === TOKEN_URL;
      (isToken ? this.tokenCalls : this.calls).push(call);
      const queue = isToken ? this.tokenReplies : this.replies;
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
}

export function createClient(): KoreClient {
  return new KoreClient(CLIENT_ID, CLIENT_SECRET);
}

/** Runs backoff and rate-limit waits immediately, leaving request timeouts alone. */
export function skipDelays(): void {
  const realSetTimeout = globalThis.setTimeout;
  jest.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms = 0) =>
    realSetTimeout(fn, ms >= REQUEST_TIMEOUT ? ms : 0)) as any);
}

export function silenceConsole(): void {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
}
