import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KoreClient } from '../src';
import {
  CLIENT_ID, CLIENT_SECRET, MockApi, createClient, json, networkFailure, silenceConsole, skipDelays, tokenReply
} from './helpers/mockApi';

let api: MockApi;

beforeEach(() => {
  skipDelays();
  silenceConsole();
  api = new MockApi().reply(json(200, {}));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('credentials', () => {
  it.each([
    ['', CLIENT_SECRET, 'Client ID is required'],
    [CLIENT_ID, ' ', 'Client Secret is required'],
    ['short', CLIENT_SECRET, 'Invalid Client ID format'],
    [CLIENT_ID, 'short', 'Invalid Client Secret format']
  ])('rejects %p / %p', (id, secret, message) => {
    expect(() => new KoreClient(id, secret)).toThrow(message);
  });

  it('does not expose the credentials when serialized', () => {
    const client = createClient();
    expect(Object.keys(client)).not.toEqual(expect.arrayContaining(['_clientId']));
    expect(Object.keys(client)).not.toEqual(expect.arrayContaining(['_clientSecret']));
  });
});

it('dispose clears the credentials and token', async () => {
  const client = createClient();
  await client.wirelessApi.getSim('DE1');
  client.dispose();
  await client.wirelessApi.getSim('DE1');
  expect(new URLSearchParams(api.tokenCalls[1].body).get('client_secret')).toBe('');
});

describe('access token', () => {
  it('is requested with client credentials', async () => {
    await createClient().wirelessApi.getSim('DE1');

    expect(api.tokenCalls).toHaveLength(1);
    expect(api.tokenCalls[0].method).toBe('POST');
    expect(api.tokenCalls[0].headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    expect(Object.fromEntries(new URLSearchParams(api.tokenCalls[0].body))).toEqual({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'client_credentials'
    });
  });

  it('is reused by later requests and other APIs', async () => {
    const client = createClient();
    await client.wirelessApi.getSim('DE1');
    await client.wirelessApi.listSims();
    await client.webhook.listSecrets();
    expect(api.tokenCalls).toHaveLength(1);
  });

  it('is fetched once for concurrent requests', async () => {
    const client = createClient();
    await Promise.all([client.wirelessApi.getSim('DE1'), client.webhook.listSecrets(), client.clientApi.getPingStatus()]);
    expect(api.tokenCalls).toHaveLength(1);
  });

  it('is refreshed ten minutes before it expires', async () => {
    api.replyToken(tokenReply('first'), tokenReply('second'));
    const client = createClient();
    const start = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(start);

    await client.webhook.listSecrets();
    now.mockReturnValue(start + 49 * 60 * 1000);
    await client.webhook.listSecrets();
    now.mockReturnValue(start + 51 * 60 * 1000);
    await client.webhook.listSecrets();

    expect(api.calls.map(c => c.headers.Authorization)).toEqual(['Bearer first', 'Bearer first', 'Bearer second']);
  });

  it('rejects bad credentials without retrying or calling the API', async () => {
    api.replyToken(json(401, { error: 'invalid_client' }));
    await expect(createClient().wirelessApi.getSim('DE1')).rejects.toThrow(
      'Failed to get token: Authentication failed'
    );
    expect(api.tokenCalls).toHaveLength(1);
    expect(api.calls).toHaveLength(0);
  });

  it('recovers on the next request after a failed token request', async () => {
    api.replyToken(json(500, {}), json(500, {}), json(500, {}), tokenReply('recovered'));
    const client = createClient();

    const failed = await Promise.allSettled([client.wirelessApi.getSim('DE1'), client.webhook.listSecrets()]);
    expect(failed.map(r => r.status)).toEqual(['rejected', 'rejected']);
    expect(api.tokenCalls).toHaveLength(3);

    await client.wirelessApi.getSim('DE1');
    await client.webhook.listSecrets();
    expect(api.tokenCalls).toHaveLength(4);
    expect(api.calls.map(c => c.headers.Authorization)).toEqual(['Bearer recovered', 'Bearer recovered']);
  });

  it.each([
    ['a 429', json(429, {})],
    ['a 503', json(503, {})],
    ['an HTML error page', () => new Response('<h1>Busy</h1>', { status: 502 })],
    ['a network failure', networkFailure]
  ])('retries the login after %s', async (_name, reply) => {
    api.replyToken(reply, tokenReply());
    await expect(createClient().wirelessApi.getSim('DE1')).resolves.toEqual({});
    expect(api.tokenCalls).toHaveLength(2);
  });

  it('gives up on a busy login after 3 attempts, with a real error', async () => {
    api.replyToken(json(429, { message: 'Slow down' }));
    const error = await createClient().wirelessApi.getSim('DE1').catch(e => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ message: 'Slow down', code: 429 });
    expect(api.tokenCalls).toHaveLength(3);
    expect(api.calls).toHaveLength(0);
  });

  it('does not retry a login that KORE refuses', async () => {
    api.replyToken(json(400, {}));
    await expect(createClient().wirelessApi.getSim('DE1')).rejects.toMatchObject({ code: 400 });
    expect(api.tokenCalls).toHaveLength(1);
  });

  it('rejects a malformed token response', async () => {
    api.replyToken(json(200, { expires_in: 3600, token_type: 'Bearer' }));
    await expect(createClient().wirelessApi.getSim('DE1')).rejects.toThrow('Invalid access token in response');
  });
});
