import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KoreClient } from '../src';
import {
  CLIENT_ID, CLIENT_SECRET, DEVELOPER_CREDENTIALS, MockApi, createClient, createDeveloperClient, json, silenceConsole,
  skipDelays, tokenReply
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

const withPortal = (developerPortal: object) => new KoreClient(CLIENT_ID, CLIENT_SECRET, { developerPortal });

describe('Developer portal login', () => {
  it('uses its own credentials and token, and leaves the main login alone', async () => {
    api.replyToken(tokenReply('main')).replyDeveloperToken(tokenReply('portal'));
    const client = createDeveloperClient();

    await client.connectivityPro.listPlans('AC1');
    expect(api.tokenCalls).toHaveLength(0);
    await client.wirelessApi.listSims();
    await client.sms.listMessages();

    expect(api.calls.map(call => call.headers.Authorization)).toEqual(['Bearer portal', 'Bearer main', 'Bearer portal']);
    expect(api.tokenCalls).toHaveLength(1);
    expect(api.developerTokenCalls).toHaveLength(1);
    expect(Object.fromEntries(new URLSearchParams(api.developerTokenCalls[0].body))).toEqual({
      client_id: DEVELOPER_CREDENTIALS.clientId,
      client_secret: DEVELOPER_CREDENTIALS.clientSecret,
      grant_type: 'client_credentials'
    });
  });

  it('keeps Wireless working when the portal login fails, and recovers', async () => {
    api.replyDeveloperToken(json(401, {}), tokenReply('portal'));
    const client = createDeveloperClient();
    await expect(client.connectivityPro.listPlans('AC1')).rejects.toThrow('Authentication failed');
    await expect(client.wirelessApi.listSims()).resolves.toEqual({});
    await expect(client.connectivityPro.listPlans('AC1')).resolves.toEqual({});
  });

  it('fetches one token for simultaneous calls and refreshes it before it expires', async () => {
    api.replyDeveloperToken(tokenReply('first', 1000), tokenReply('second', 1000));
    const client = createDeveloperClient();
    const start = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(start);
    await Promise.all([client.connectivityPro.listPlans('AC1'), client.sms.listMessages()]);
    expect(api.developerTokenCalls).toHaveLength(1);
    now.mockReturnValue(start + 901_000);
    await client.sms.listMessages();
    expect(api.calls.at(-1)?.headers.Authorization).toBe('Bearer second');
  });

  it('sends an API key without logging in when that is all it has', async () => {
    await withPortal({ apiKey: 'key-1' }).sms.listMessages();
    expect(api.calls[0].headers['x-api-key']).toBe('key-1');
    expect(api.calls[0].headers.Authorization).toBeUndefined();
    expect(api.developerTokenCalls).toHaveLength(0);
  });

  it('sends the API key and token together when it has both', async () => {
    await withPortal({ ...DEVELOPER_CREDENTIALS, apiKey: 'key-1' }).sms.listMessages();
    expect(api.calls[0].headers).toMatchObject({ 'x-api-key': 'key-1', Authorization: 'Bearer test-token' });
  });

  it('explains what is missing when there are no portal credentials', async () => {
    await expect(createClient().connectivityPro.listPlans('AC1')).rejects.toThrow('need Developer portal credentials');
    expect(api.calls).toHaveLength(0);
  });

  it('rejects incomplete credentials', () => {
    expect(() => withPortal({ clientId: 'only' })).toThrow('need both clientId and clientSecret');
    expect(() => withPortal({})).toThrow('or an apiKey');
  });

  it('forgets the credentials on dispose', async () => {
    const client = createDeveloperClient();
    client.dispose();
    await expect(client.sms.listMessages()).rejects.toThrow('need Developer portal credentials');
  });
});
