import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { KoreClient } from '../src';
import { MockApi, createClient, json, silenceConsole, skipDelays } from './helpers/mockApi';

const WEBHOOK = 'https://webhook.api.korewireless.com/v1';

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

it('createSecret posts the name and returns the secret', async () => {
  const secret = { id: 'S1', name: 'main', secret: 'value', status: 'pending', last_modified: '2025-01-01' };
  api.reply(json(201, secret));

  await expect(client.webhook.createSecret({ Name: 'main' })).resolves.toEqual(secret);
  expect(api.calls).toHaveLength(1);
  expect(api.calls[0]).toMatchObject({ method: 'POST', url: `${WEBHOOK}/secrets`, body: '{"Name":"main"}' });
  expect(api.calls[0].headers['Content-Type']).toBe('application/json');
});

it('modifySecret patches the secret', async () => {
  api.reply(json(200, { id: 'S1', status: 'active' }));

  await expect(client.webhook.modifySecret('S1', { Status: 'active' })).resolves.toEqual({ id: 'S1', status: 'active' });
  expect(api.calls).toHaveLength(1);
  expect(api.calls[0]).toMatchObject({ method: 'PATCH', url: `${WEBHOOK}/secrets/S1`, body: '{"Status":"active"}' });
  expect(api.calls[0].headers['Content-Type']).toBe('application/json');
});

it('listSecrets passes snake_case paging', async () => {
  const page = { data: [], meta_data: { count: 0, page_size: 10, page_number: 2 } };
  api.reply(json(200, page));

  await expect(client.webhook.listSecrets(10, 2)).resolves.toEqual(page);
  expect(api.calls[0]).toMatchObject({ method: 'GET', url: `${WEBHOOK}/secrets?page_size=10&page_number=2` });
});

it('listSecrets filters by status', async () => {
  api.reply(json(200, { data: [], meta_data: {} }));
  await client.webhook.listSecrets(undefined, undefined, 'active');
  expect(api.calls[0].url).toBe(`${WEBHOOK}/secrets?status=active`);
});

it('createSecret is sent only once on a server error', async () => {
  api.reply(json(500, {}));
  await expect(client.webhook.createSecret({ Name: 'main' })).rejects.toMatchObject({ status: 500 });
  expect(api.calls).toHaveLength(1);
});

it('getPingStatus returns the response unchanged', async () => {
  api.reply(json(200, { status: 'ok' }));

  await expect(client.clientApi.getPingStatus()).resolves.toEqual({ status: 'ok' });
  expect(api.calls[0]).toMatchObject({ method: 'GET', url: 'https://client.api.korewireless.com/v1/ping' });
});
