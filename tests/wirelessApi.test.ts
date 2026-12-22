import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KoreClient } from '../src';
import { MockApi, createClient, empty, json, silenceConsole, skipDelays } from './helpers/mockApi';

const BASE = 'https://programmable-wireless.api.korewireless.com/v1';
const FORM = 'application/x-www-form-urlencoded';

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

type Case = [name: string, run: (c: KoreClient) => Promise<unknown>, url: string];

const paging = { pageSize: 50, page: 2, pageToken: 'tok' };
const pagingQuery = 'PageSize=50&Page=2&PageToken=tok';

describe('read requests', () => {
  const cases: Case[] = [
    ['listDataUsage', c => c.wirelessApi.listDataUsage(), '/UsageRecords'],
    [
      'listDataUsage with filters',
      c => c.wirelessApi.listDataUsage({ start: '2025-01-01', end: '2025-01-31', granularity: 'daily', ...paging }),
      `/UsageRecords?Start=2025-01-01&End=2025-01-31&Granularity=daily&${pagingQuery}`
    ],
    ['listDataUsageForSim', c => c.wirelessApi.listDataUsageForSim('DE1'), '/Sims/DE1/UsageRecords'],
    [
      'listDataUsageForSim with filters',
      c =>
        c.wirelessApi.listDataUsageForSim('DE1', {
          start: '2025-01-01', end: '2025-01-31', granularity: 'hourly', ...paging
        }),
      `/Sims/DE1/UsageRecords?Start=2025-01-01&End=2025-01-31&Granularity=hourly&${pagingQuery}`
    ],
    ['listRatePlans', c => c.wirelessApi.listRatePlans(), '/RatePlans'],
    ['listRatePlans with paging', c => c.wirelessApi.listRatePlans(paging), `/RatePlans?${pagingQuery}`],
    ['getRatePlan', c => c.wirelessApi.getRatePlan('WP1'), '/RatePlans/WP1'],
    ['listSims', c => c.wirelessApi.listSims(), '/Sims'],
    [
      'listSims with filters',
      c =>
        c.wirelessApi.listSims({
          status: 'active', iccid: '8901', ratePlan: 'WP1', eId: 'E1', simRegistrationCode: 'R1', ...paging
        }),
      `/Sims?Status=active&Iccid=8901&RatePlan=WP1&EId=E1&SimRegistrationCode=R1&${pagingQuery}`
    ],
    ['listSims with a page size over 100', c => c.wirelessApi.listSims({ pageSize: 1000 }), '/Sims?PageSize=1000'],
    ['getSim', c => c.wirelessApi.getSim('DE1'), '/Sims/DE1'],
    ['getCommand', c => c.wirelessApi.getCommand(), '/Commands'],
    [
      'getCommand with filters',
      c =>
        c.wirelessApi.getCommand({
          sim: 'DE1', status: 'delivered', direction: 'to_sim', transport: 'sms', ...paging
        }),
      `/Commands?Sim=DE1&Status=delivered&Direction=to_sim&Transport=sms&${pagingQuery}`
    ],
    ['getCommandBySid', c => c.wirelessApi.getCommandBySid('DC1'), '/Commands/DC1'],
    ['getDataSessions', c => c.wirelessApi.getDataSessions('DE1'), '/Sims/DE1/DataSessions'],
    [
      'getDataSessions with paging',
      c => c.wirelessApi.getDataSessions('DE1', paging),
      `/Sims/DE1/DataSessions?${pagingQuery}`
    ]
  ];

  it.each(cases)('%s', async (_name, run, path) => {
    const payload = { marker: 'returned as is', meta: { page: 0 } };
    api.reply(json(200, payload));

    await expect(run(client)).resolves.toEqual(payload);

    expect(api.calls).toHaveLength(1);
    expect(api.calls[0]).toMatchObject({ method: 'GET', url: BASE + path });
    expect(api.calls[0].body).toBeUndefined();
    expect(api.calls[0].headers).toMatchObject({
      Authorization: 'Bearer test-token',
      Accept: 'application/json'
    });
  });
});

describe('write requests', () => {
  it.each([200, 202])('updateSim sends a form and accepts %i', async status => {
    api.reply(json(status, { sid: 'DE1', status: 'active' }));

    const result = await client.wirelessApi.updateSim('DE1', {
      Status: 'active',
      RatePlan: 'WP1',
      FriendlyName: 'Van 12 & trailer',
      CallbackUrl: 'https://example.com/hook?a=1',
      UniqueName: undefined
    });

    expect(result).toEqual({ sid: 'DE1', status: 'active' });
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0]).toMatchObject({ method: 'POST', url: `${BASE}/Sims/DE1` });
    expect(api.calls[0].headers['Content-Type']).toBe(FORM);
    expect(Object.fromEntries(new URLSearchParams(api.calls[0].body))).toEqual({
      Status: 'active',
      RatePlan: 'WP1',
      FriendlyName: 'Van 12 & trailer',
      CallbackUrl: 'https://example.com/hook?a=1'
    });
  });

  it.each([201, 202])('createCommand sends a form and accepts %i', async status => {
    api.reply(json(status, { sid: 'DC1', status: 'queued' }));

    const result = await client.wirelessApi.createCommand({
      Command: 'AT+RESET',
      Sim: 'DE1',
      CommandMode: 'text',
      DeliveryReceiptRequested: false
    });

    expect(result).toEqual({ sid: 'DC1', status: 'queued' });
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0]).toMatchObject({ method: 'POST', url: `${BASE}/Commands` });
    expect(api.calls[0].headers['Content-Type']).toBe(FORM);
    expect(Object.fromEntries(new URLSearchParams(api.calls[0].body))).toEqual({
      Command: 'AT+RESET',
      Sim: 'DE1',
      CommandMode: 'text',
      DeliveryReceiptRequested: 'false'
    });
  });

  it.each([200, 202])('createRatePlan accepts %i and passes spec-style names through', async status => {
    api.reply(json(status, { sid: 'WP1' }));

    await expect(
      client.wirelessApi.createRatePlan({ UniqueName: 'plan', DataEnabled: true, DataLimit: 500 })
    ).resolves.toEqual({ sid: 'WP1' });

    expect(api.calls[0]).toMatchObject({
      method: 'POST',
      url: `${BASE}/RatePlans`,
      body: 'UniqueName=plan&DataEnabled=true&DataLimit=500'
    });
  });

  it('createRatePlan sends camelCase fields under the names KORE expects', async () => {
    api.reply(json(200, { sid: 'WP1' }));

    await client.wirelessApi.createRatePlan({
      uniqueName: 'plan',
      dataEnabled: true,
      internationalRoaming: ['data', 'messaging'],
      internationalRoamingDataLimit: 50
    });

    expect(api.calls[0].body).toBe(
      'UniqueName=plan&DataEnabled=true&InternationalRoaming=data&InternationalRoaming=messaging&InternationalRoamingDataLimit=50'
    );
  });

  it('prefers the KORE name when a rate plan field is given both ways', async () => {
    api.reply(json(200, { sid: 'WP1' }));
    await client.wirelessApi.updateRatePlan('WP1', { FriendlyName: 'new', friendlyName: 'old' });
    expect(api.calls[0].body).toBe('FriendlyName=new');
  });

  it('createRatePlan is sent only once on a server error', async () => {
    api.reply(json(500, {}));
    await expect(client.wirelessApi.createRatePlan({ UniqueName: 'plan' })).rejects.toMatchObject({ status: 500 });
    expect(api.calls).toHaveLength(1);
  });

  it('updateRatePlan sends a form', async () => {
    api.reply(json(200, { sid: 'WP1' }));

    await expect(client.wirelessApi.updateRatePlan('WP1', { FriendlyName: 'New' })).resolves.toEqual({ sid: 'WP1' });

    expect(api.calls[0]).toMatchObject({ method: 'POST', url: `${BASE}/RatePlans/WP1`, body: 'FriendlyName=New' });
  });
});

describe('delete requests', () => {
  const cases: [string, (c: KoreClient) => Promise<unknown>, string, number][] = [
    ['deleteSim', c => c.wirelessApi.deleteSim('DE1'), '/Sims/DE1', 204],
    ['deleteRatePlan', c => c.wirelessApi.deleteRatePlan('WP1'), '/RatePlans/WP1', 204],
    ['deleteCommand', c => c.wirelessApi.deleteCommand('DC1'), '/Commands/DC1', 204],
    ['deleteCommand', c => c.wirelessApi.deleteCommand('DC1'), '/Commands/DC1', 202]
  ];

  it.each(cases)('%s (%#)', async (_name, run, path, status) => {
    api.reply(empty(status));
    await expect(run(client)).resolves.toBeNull();
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0]).toMatchObject({ method: 'DELETE', url: BASE + path });
  });
});

it('returns results to the right caller when requests overlap', async () => {
  api.reply(json(200, { sid: 'first' }), json(200, { sid: 'second' }), json(200, { sid: 'third' }));

  const sims = await Promise.all(['1', '2', '3'].map(sid => client.wirelessApi.getSim(sid)));

  expect(sims.map(s => s.sid)).toEqual(['first', 'second', 'third']);
  expect(api.calls.map(c => c.url)).toEqual([`${BASE}/Sims/1`, `${BASE}/Sims/2`, `${BASE}/Sims/3`]);
});
