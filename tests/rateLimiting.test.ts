import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KoreClient, KoreClientOptions } from '../src';
import { DEVELOPER_CREDENTIALS, MockApi, createClient, json, silenceConsole, tokenReply } from './helpers/mockApi';

const START = Date.UTC(2026, 0, 1);

let api: MockApi;
let sentAt: number[];

beforeEach(() => {
  vi.useFakeTimers({ now: START });
  vi.spyOn(Math, 'random').mockReturnValue(0);
  silenceConsole();
  api = new MockApi();
  sentAt = [];
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

type Reply = Parameters<MockApi['reply']>[0];

/** Records when each request is sent, in milliseconds since the test started */
const timed = (reply: Reply): Reply => () => {
  sentAt.push(Date.now() - START);
  return reply();
};

const slow = (ms: number): Reply => async () => {
  await new Promise(resolve => setTimeout(resolve, ms));
  return json(200, {})();
};

async function settle<T>(promise: Promise<T>): Promise<PromiseSettledResult<T>> {
  const settled = Promise.allSettled([promise]);
  await vi.runAllTimersAsync();
  return (await settled)[0];
}

const repeat = (times: number, run: () => Promise<unknown>) => Promise.all(Array.from({ length: times }, run));

const apis: [name: keyof NonNullable<KoreClientOptions['rateLimits']>, run: (c: KoreClient) => Promise<unknown>][] = [
  ['wirelessApi', c => c.wirelessApi.getSim('DE1')],
  ['clientApi', c => c.clientApi.getPingStatus()],
  ['webhook', c => c.webhook.listSecrets()],
  ['superSim', c => c.superSim.getSim('HS1')],
  ['iam', c => c.iam.listAccounts()],
  ['sms', c => c.sms.listMessages()],
  ['connectivityPro', c => c.connectivityPro.listPlans('AC1')]
];

describe('request limits', () => {
  it.each(apis)('%s starts at most 10 requests per second', async (_name, run) => {
    api.reply(timed(json(200, {})));
    const client = createClient({ developerPortal: DEVELOPER_CREDENTIALS });
    await settle(repeat(4, () => run(client)));
    expect(sentAt).toEqual([0, 100, 200, 300]);
  });

  it.each(apis)('%s uses the limits passed to KoreClient', async (name, run) => {
    api.reply(timed(slow(1000)));
    const client = createClient({
      developerPortal: DEVELOPER_CREDENTIALS,
      rateLimits: { [name]: { requestsPerSecond: 20, maxConcurrent: 2 } }
    });
    await settle(repeat(4, () => run(client)));
    expect(sentAt).toEqual([0, 50, 1000, 1050]);
  });

  it('Wireless sends one request at a time by default', async () => {
    api.reply(timed(slow(300)));
    const client = createClient();
    await settle(repeat(3, () => client.wirelessApi.getSim('DE1')));
    expect(sentAt).toEqual([0, 300, 600]);
  });

  it('other APIs have at most 10 requests in progress by default', async () => {
    api.reply(timed(slow(5000)));
    const client = createClient();
    await settle(repeat(11, () => client.superSim.getSim('HS1')));
    expect(sentAt.slice(9)).toEqual([900, 5000]);
  });

  it('other APIs carry on while a request waits to be retried', async () => {
    api.reply(json(429, {}), timed(json(200, {})));
    const client = createClient({ rateLimits: { superSim: { maxConcurrent: 1 } } });
    await settle(repeat(2, () => client.superSim.getSim('HS1')));
    expect(sentAt).toEqual([100, 2000]);
  });

  it('Wireless requests keep their order while one waits to be retried', async () => {
    api.reply(json(429, {}), json(200, {}));
    const client = createClient();
    await settle(Promise.all([client.wirelessApi.getSim('DE1'), client.wirelessApi.getSim('DE2')]));
    expect(api.calls.map(call => call.url.slice(-3))).toEqual(['DE1', 'DE1', 'DE2']);
  });

  it.each([
    { requestsPerSecond: 0 }, { requestsPerSecond: Number.NaN }, { maxConcurrent: 0 }, { maxConcurrent: 1.5 }
  ])('rejects %o', limits => {
    expect(() => createClient({ rateLimits: { superSim: limits } })).toThrow(/must be/);
  });
});

describe('waiting before a retry', () => {
  const send = (...replies: Reply[]) => {
    api.reply(...replies.map(timed));
    return settle(createClient().wirelessApi.getSim('DE1'));
  };

  it('is 2 then 4 seconds', async () => {
    await send(json(500, {}));
    expect(sentAt).toEqual([0, 2000, 6000]);
  });

  it('has up to half as much again added at random', async () => {
    vi.mocked(Math.random).mockReturnValue(0.5);
    await send(json(500, {}));
    expect(sentAt).toEqual([0, 2500, 7500]);
  });

  it.each([429, 503])('is as long as Retry-After asks on a %i', async status => {
    await send(json(status, {}, { 'Retry-After': '10' }), json(200, {}));
    expect(sentAt).toEqual([0, 10_000]);
  });

  it('understands Retry-After as a date', async () => {
    await send(json(429, {}, { 'Retry-After': new Date(START + 20_000).toUTCString() }), json(200, {}));
    expect(sentAt).toEqual([0, 20_000]);
  });

  it.each(['1', '0', '-5', 'soon', ''])('is never shortened by Retry-After: %j', async value => {
    await send(json(429, {}, { 'Retry-After': value }), json(200, {}));
    expect(sentAt).toEqual([0, 2000]);
  });

  it('is skipped when Retry-After is over a minute, and the error says how long to wait', async () => {
    const result = await send(json(429, {}, { 'Retry-After': '61' }));
    expect(result).toMatchObject({ status: 'rejected', reason: { name: 'ApiError', status: 429, retryAfter: 61 } });
    expect(sentAt).toEqual([0]);
  });

  it('follows Retry-After at login', async () => {
    api.replyToken(timed(json(429, {}, { 'Retry-After': '10' })), timed(tokenReply()));
    api.reply(json(200, {}));
    await settle(createClient().superSim.getSim('HS1'));
    expect(sentAt).toEqual([0, 10_000]);
  });
});
