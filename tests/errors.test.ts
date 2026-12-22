import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { KoreClient, WirelessApi } from '../src';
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
  jest.restoreAllMocks();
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

/**
 * These record what the SDK does today, not what it should do. When one of
 * these issues is fixed on purpose, update its test to the new behavior.
 */
describe('known issues (current behavior)', () => {
  it("drops the API's own error code and message", async () => {
    api.reply(json(400, { code: 20001, message: 'Invalid RatePlan', more_info: 'https://example.com' }));
    await expect(client.wirelessApi.getSim('DE1')).rejects.toMatchObject({
      message: 'Request failed',
      code: 400,
      details: 'https://docs.korewireless.com/errors/400'
    });
  });

  it('sends camelCase rate plan fields and indexed arrays, unlike the spec', async () => {
    api.reply(json(200, {}));
    await client.wirelessApi.createRatePlan({ uniqueName: 'plan', internationalRoaming: ['data'] });
    expect(api.calls[0].body).toBe('uniqueName=plan&internationalRoaming%5B0%5D=data');
  });

  it('sends webhook bodies as a form, where the spec says JSON', async () => {
    api.reply(json(201, {}));
    await client.webhook.createSecret({ Name: 'main' });
    expect(api.calls[0].headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    expect(api.calls[0].body).toBe('Name=main');
  });

  it('rejects every SuperSIM call before sending it', async () => {
    api.reply(json(201, {}));
    await expect(client.superSim.registerSim('8901', 'CODE')).rejects.toThrow('Invalid request body');
    expect(api.calls).toHaveLength(0);
  });
});
