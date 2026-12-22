import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type KoreClient, Logger, LogLevel, WirelessApi } from '../src';
import { MockApi, createClient, json, networkFailure, silenceConsole, skipDelays } from './helpers/mockApi';

let api: MockApi;
let client: KoreClient;

beforeEach(() => {
  skipDelays();
  silenceConsole();
  api = new MockApi();
  client = createClient();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it.each([400, 401, 403, 404, 409, 422])('%i rejects with an ApiError and is not retried', async status => {
  api.reply(json(status, {}));
  await expect(client.wirelessApi.getSim('DE1')).rejects.toMatchObject({ name: 'ApiError', status });
  expect(api.calls).toHaveLength(1);
});

it.each([429, 500, 503])('recovers when a %i is followed by a success', async status => {
  api.reply(json(status, {}), json(200, { sid: 'DE1' }));
  await expect(client.wirelessApi.getSim('DE1')).resolves.toEqual({ sid: 'DE1' });
  expect(api.calls).toHaveLength(2);
});

it.each([429, 500])('tries a request 3 times on %i', async status => {
  api.reply(json(status, {}));
  await expect(client.webhook.listSecrets()).rejects.toMatchObject({ name: 'ApiError', status });
  expect(api.calls).toHaveLength(3);

  await expect(client.wirelessApi.getSim('DE1')).rejects.toMatchObject({ name: 'ApiError', status });
  expect(api.calls).toHaveLength(6);
});

it('uses the retry options passed to WirelessApi', async () => {
  api.reply(json(500, {}));
  const wireless = new WirelessApi(client, 10, { maxRetries: 2 });
  await expect(wireless.getSim('DE1')).rejects.toMatchObject({ status: 500 });
  expect(api.calls).toHaveLength(2);
});

describe('createCommand', () => {
  const command = { Command: 'x', Sim: 'DE1' };

  it.each([500, 502, 503, 504])('is sent only once on %i', async status => {
    api.reply(json(status, {}));
    await expect(client.wirelessApi.createCommand(command)).rejects.toMatchObject({ name: 'ApiError', status });
    expect(api.calls).toHaveLength(1);
  });

  it('is sent only once on a network failure', async () => {
    api.reply(networkFailure);
    await expect(client.wirelessApi.createCommand(command)).rejects.toThrow('fetch failed');
    expect(api.calls).toHaveLength(1);
  });

  it('is sent only once even with custom retry options', async () => {
    api.reply(json(500, {}));
    const wireless = new WirelessApi(client, 10, { shouldRetry: () => true });
    await expect(wireless.createCommand(command)).rejects.toMatchObject({ status: 500 });
    expect(api.calls).toHaveLength(1);
  });

  it('is retried on 429, because a rate-limited command was not accepted', async () => {
    api.reply(json(429, {}), json(201, { sid: 'DC1' }));
    await expect(client.wirelessApi.createCommand(command)).resolves.toEqual({ sid: 'DC1' });
    expect(api.calls).toHaveLength(2);
  });
});

it('recovers from a network failure', async () => {
  api.reply(networkFailure, json(200, { sid: 'DE1' }));
  await expect(client.wirelessApi.getSim('DE1')).resolves.toEqual({ sid: 'DE1' });
  expect(api.calls).toHaveLength(2);
});

it('keeps processing queued requests after one fails', async () => {
  api.reply(json(404, {}), json(200, { sid: 'DE2' }));
  const [first, second] = await Promise.allSettled([
    client.wirelessApi.getSim('DE1'),
    client.wirelessApi.getSim('DE2')
  ]);
  expect(first.status).toBe('rejected');
  expect(second).toEqual({ status: 'fulfilled', value: { sid: 'DE2' } });
});

describe('error details', () => {
  it("reports KORE's message, code and link, keeping code as the HTTP status", async () => {
    api.reply(json(400, { code: 20001, status: 400, message: 'Invalid RatePlan', more_info: 'https://example.com/20001' }));
    await expect(client.wirelessApi.getSim('DE1')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Invalid RatePlan',
      status: 400,
      code: 400,
      apiCode: 20001,
      details: 'https://example.com/20001'
    });
  });

  it('reads the link from info, as the Webhook API sends it', async () => {
    api.reply(json(404, { code: 7, status: 404, message: 'No such secret', info: 'https://example.com/7' }));
    await expect(client.webhook.listSecrets()).rejects.toMatchObject({
      message: 'No such secret', apiCode: 7, details: 'https://example.com/7'
    });
  });

  it.each([
    ['an HTML page', () => new Response('<h1>Bad gateway</h1>', { status: 404 })],
    ['an empty body', () => new Response(null, { status: 404 })],
    ['JSON without a message', json(404, {})]
  ])('falls back to a general message for %s', async (_name, reply) => {
    api.reply(reply);
    const error = await client.wirelessApi.getSim('DE1').catch(e => e);
    expect(error).toMatchObject({
      message: 'Request failed', status: 404, code: 404, details: 'https://docs.korewireless.com/errors/404'
    });
    expect(error.apiCode).toBeUndefined();
  });
});

describe('debug logging', () => {
  it('masks secrets in responses', async () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    Logger.configure({ level: LogLevel.DEBUG });
    try {
      api.reply(json(201, { id: 'S1', secret: 'very-private-value' }));
      await expect(client.webhook.createSecret({ Name: 'main' })).resolves.toMatchObject({ secret: 'very-private-value' });
    } finally {
      Logger.configure({ level: LogLevel.INFO });
    }
    const output = JSON.stringify(debug.mock.calls);
    expect(output).toContain('S1');
    expect(output).not.toContain('very-private-value');
  });
});
