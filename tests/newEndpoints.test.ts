import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KoreClient } from '../src';
import { type EndpointCase, body, connectivityProCases } from './helpers/connectivityProCases';
import { MockApi, createDeveloperClient, empty, json, silenceConsole, skipDelays } from './helpers/mockApi';

let api: MockApi;
let client: KoreClient;

beforeEach(() => {
  skipDelays();
  silenceConsole();
  api = new MockApi();
  client = createDeveloperClient();
});

afterEach(() => {
  vi.restoreAllMocks();
});

const page = { pageSize: 5, page: 2, pageToken: 'tok' };
const pageQuery = 'PageSize=5&Page=2&PageToken=tok';

const superSimReads: EndpointCase[] = [
  ['GET', '/Fleets', c => c.superSim.listFleets()],
  ['GET', `/Fleets?NetworkAccessProfile=HA1&${pageQuery}`, c => c.superSim.listFleets({ networkAccessProfile: 'HA1', ...page })],
  ['GET', '/Fleets/HF1', c => c.superSim.getFleet('HF1')],
  ['GET', `/Sims?Status=active&Fleet=HF1&Iccid=89&${pageQuery}`, c => c.superSim.listSims({ status: 'active', fleet: 'HF1', iccid: '89', ...page })],
  ['GET', '/Sims/HS1', c => c.superSim.getSim('HS1')],
  ['GET', `/Sims/HS1/BillingPeriods?${pageQuery}`, c => c.superSim.listBillingPeriods('HS1', page)],
  ['GET', `/Sims/HS1/IpAddresses?${pageQuery}`, c => c.superSim.listIpAddresses('HS1', page)],
  ['GET', `/IpCommands?Sim=HS1&SimIccid=89&Status=sent&Direction=to_sim&${pageQuery}`, c => c.superSim.listIpCommands({ sim: 'HS1', simIccid: '89', status: 'sent', direction: 'to_sim', ...page })],
  ['GET', '/IpCommands/HG1', c => c.superSim.getIpCommand('HG1')],
  ['GET', `/SmsCommands?Sim=HS1&Status=delivered&Direction=to_sim&${pageQuery}`, c => c.superSim.listSmsCommands({ sim: 'HS1', status: 'delivered', direction: 'to_sim', ...page })],
  ['GET', '/SmsCommands/HC1', c => c.superSim.getSmsCommand('HC1')],
  ['GET', `/ESimProfiles?Eid=E1&SimSid=HS1&Status=new&${pageQuery}`, c => c.superSim.listEsimProfiles({ eid: 'E1', simSid: 'HS1', status: 'new', ...page })],
  ['GET', '/ESimProfiles/HP1', c => c.superSim.getEsimProfile('HP1')],
  ['GET', `/Networks?IsoCountry=US&Mcc=310&Mnc=410&${pageQuery}`, c => c.superSim.listNetworks({ isoCountry: 'US', mcc: '310', mnc: '410', ...page })],
  ['GET', '/Networks/HW1', c => c.superSim.getNetwork('HW1')],
  ['GET', `/NetworkAccessProfiles?${pageQuery}`, c => c.superSim.listNetworkAccessProfiles(page)],
  ['GET', '/NetworkAccessProfiles/HA1', c => c.superSim.getNetworkAccessProfile('HA1')],
  ['GET', `/NetworkAccessProfiles/HA1/Networks?${pageQuery}`, c => c.superSim.listNetworkAccessProfileNetworks('HA1', page)],
  ['GET', '/NetworkAccessProfiles/HA1/Networks/HW1', c => c.superSim.getNetworkAccessProfileNetwork('HA1', 'HW1')],
  ['GET', `/SettingsUpdates?Sim=HS1&Status=scheduled&${pageQuery}`, c => c.superSim.listSettingsUpdates({ sim: 'HS1', status: 'scheduled', ...page })],
  [
    'GET',
    `/UsageRecords?Sim=HS1&Fleet=HF1&Network=HW1&IsoCountry=US&Group=sim&Granularity=day&StartTime=2026-01-01&EndTime=2026-02-01&${pageQuery}`,
    c =>
      c.superSim.listUsageRecords({
        sim: 'HS1', fleet: 'HF1', network: 'HW1', isoCountry: 'US', group: 'sim', granularity: 'day',
        startTime: '2026-01-01', endTime: '2026-02-01', ...page
      })
  ]
];

const superSimWrites: [...EndpointCase, form: string, status: number][] = [
  ['POST', '/Fleets/HF1', c => c.superSim.updateFleet('HF1', { UniqueName: 'a', DataLimit: 5 }), 'UniqueName=a&DataLimit=5', 200],
  ['POST', '/ESimProfiles', c => c.superSim.createEsimProfile({ Eid: 'E1', GenerateMatchingId: true }), 'Eid=E1&GenerateMatchingId=true', 201],
  ['POST', '/NetworkAccessProfiles', c => c.superSim.createNetworkAccessProfile({ UniqueName: 'a', Networks: ['HW1', 'HW2'] }), 'UniqueName=a&Networks=HW1&Networks=HW2', 201],
  ['POST', '/NetworkAccessProfiles/HA1', c => c.superSim.updateNetworkAccessProfile('HA1', { UniqueName: 'b' }), 'UniqueName=b', 200],
  ['POST', '/NetworkAccessProfiles/HA1/Networks', c => c.superSim.addNetworkAccessProfileNetwork('HA1', 'HW1'), 'Network=HW1', 201]
];

const newClient = { name: 'n', locked: false, scopes: { products: ['SuperSIM' as const] } };
const messages = {
  accountId: 'AC1', msisdn: '1', iccid: '2', fromDate: '2026-01-01', toDate: '2026-01-02', direction: 'to_sim', mid: 'M1',
  pageIndex: 1, maxPageItem: 10, sortOrder: 'asc'
} as const;
const messagesQuery =
  'account-id=AC1&msisdn=1&iccid=2&from-date=2026-01-01&to-date=2026-01-02&direction=to_sim&mid=M1&page-index=1&max-page-item=10&sort-order=asc';

const apis: [name: string, base: string, cases: EndpointCase[]][] = [
  ['SuperSIM', 'https://supersim.api.korewireless.com/v1', superSimReads],
  ['Client', 'https://client.api.korewireless.com/v1', [
    ['GET', '/clients?page_size=5&page_number=2&client_type=admin', c => c.clientApi.listClients({ pageSize: 5, pageNumber: 2, clientType: 'admin' })],
    ['GET', '/clients/C1', c => c.clientApi.getClient('C1')],
    ['POST', '/clients', c => c.clientApi.createClient(newClient)]
  ]],
  ['IAM', 'https://iam.api.korewireless.com/v1', [
    ['GET', '/accounts?account_id=AC1', c => c.iam.listAccounts({ accountId: 'AC1' })],
    ['POST', '/accounts', c => c.iam.createAccount({ friendly_name: 'n' })],
    ['GET', '/platform_account_mappings?account_id=AC1', c => c.iam.listPlatformAccountMappings({ accountId: 'AC1' })]
  ]],
  ['SMS', 'https://api.korewireless.com/sms/v1', [
    ['POST', '/messages/send?account-id=AC1', c => c.sms.sendMessage('AC1', { iccid: '89', message: 'hi' })],
    ['GET', `/messages?${messagesQuery}`, c => c.sms.listMessages(messages)],
    ['GET', `/sms/messages?${messagesQuery}`, c => c.sms.listMessagesLegacy(messages)]
  ]],
  ['ConnectivityPro', 'https://api.korewireless.com/connectivity/v1', connectivityProCases]
];

describe.each(apis)('%s', (_name, base, cases) => {
  it.each(cases)('%s %s', async (method, path, run) => {
    api.reply(json(method === 'POST' ? 201 : 200, { marker: 'returned as is' }));
    await expect(run(client)).resolves.toEqual({ marker: 'returned as is' });
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0]).toMatchObject({ method, url: base + path });
    if (method !== 'GET') {
      expect(api.calls[0].headers['Content-Type']).toBe('application/json');
      expect(() => JSON.parse(api.calls[0].body ?? '')).not.toThrow();
    }
  });
});

it.each(superSimWrites)('SuperSIM %s %s', async (method, path, run, form, status) => {
  api.reply(json(status, { sid: 'X' }));
  await expect(run(client)).resolves.toEqual({ sid: 'X' });
  expect(api.calls[0]).toMatchObject({ method, url: `https://supersim.api.korewireless.com/v1${path}`, body: form });
});

it('SuperSIM removes a network from a profile', async () => {
  api.reply(empty(204));
  await expect(client.superSim.removeNetworkAccessProfileNetwork('HA1', 'HW1')).resolves.toBeUndefined();
  expect(api.calls[0]).toMatchObject({
    method: 'DELETE', url: 'https://supersim.api.korewireless.com/v1/NetworkAccessProfiles/HA1/Networks/HW1'
  });
});

it('sends ConnectivityPro and SMS bodies unchanged, including lists', async () => {
  api.reply(json(200, {}));
  await client.connectivityPro.suspendSims('AC1', body as never);
  await client.connectivityPro.updateSubscriptionCostCenter('AC1', [body] as never);
  await client.sms.sendMessage('AC1', { 'subscription-id': 'S1', message: 'hi' });
  expect(api.calls.map(call => JSON.parse(call.body ?? ''))).toEqual([body, [body], { 'subscription-id': 'S1', message: 'hi' }]);
});

it('escapes IDs in paths', async () => {
  api.reply(json(200, {}));
  await client.superSim.getFleet('../Sims/a?b');
  expect(api.calls[0].url).toBe('https://supersim.api.korewireless.com/v1/Fleets/..%2FSims%2Fa%3Fb');
});

const creates: [string, (c: KoreClient) => Promise<unknown>][] = [
  ['eSIM profile', c => c.superSim.createEsimProfile()],
  ['network access profile', c => c.superSim.createNetworkAccessProfile()],
  ['API client', c => c.clientApi.createClient(newClient)],
  ['account', c => c.iam.createAccount({ friendly_name: 'n' })],
  ['SMS', c => c.sms.sendMessage('AC1', { message: 'hi' })],
  ['ConnectivityPro request', c => c.connectivityPro.terminateSims('AC1', body as never)]
];

it.each(creates)('does not repeat a failed %s', async (_name, run) => {
  api.reply(json(500, {}));
  await expect(run(client)).rejects.toMatchObject({ status: 500 });
  expect(api.calls).toHaveLength(1);
});
