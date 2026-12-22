import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { KoreClient } from '../src';
import { MockApi, createClient, json, silenceConsole, skipDelays } from './helpers/mockApi';

const BASE = 'https://supersim.api.korewireless.com/v1';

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

type Case = [name: string, status: number, run: (c: KoreClient) => Promise<unknown>, path: string, body: string];

const cases: Case[] = [
  [
    'createFleet', 201,
    c => c.superSim.createFleet({ NetworkAccessProfile: 'HA1', UniqueName: 'fleet', DataEnabled: true }),
    '/Fleets', 'NetworkAccessProfile=HA1&UniqueName=fleet&DataEnabled=true'
  ],
  ['registerSim', 201, c => c.superSim.registerSim('8901', 'CODE'), '/Sims', 'Iccid=8901&RegistrationCode=CODE'],
  ['updateSim', 200, c => c.superSim.updateSim('HS1', { Status: 'active' }), '/Sims/HS1', 'Status=active'],
  ['updateSim, accepted', 202, c => c.superSim.updateSim('HS1', { Fleet: 'HF1' }), '/Sims/HS1', 'Fleet=HF1'],
  [
    'sendIpCommand', 201,
    c =>
      c.superSim.sendIpCommand('HS1', 'hi', 80, {
        payloadType: 'text', callbackUrl: 'https://e.com', callbackMethod: 'POST'
      }),
    '/IpCommands',
    'Sim=HS1&Payload=hi&DevicePort=80&PayloadType=text&CallbackUrl=https%3A%2F%2Fe.com&CallbackMethod=POST'
  ],
  [
    'sendSmsCommand', 201,
    c => c.superSim.sendSmsCommand('HS1', 'hi', { callbackUrl: 'https://e.com', callbackMethod: 'GET' }),
    '/SmsCommands', 'Sim=HS1&Payload=hi&CallbackUrl=https%3A%2F%2Fe.com&CallbackMethod=GET'
  ],
  ['sendSmsCommand without options', 201, c => c.superSim.sendSmsCommand('HS1', 'hi'), '/SmsCommands', 'Sim=HS1&Payload=hi']
];

it.each(cases)('%s', async (_name, status, run, path, body) => {
  api.reply(json(status, { sid: 'X1' }));
  await expect(run(client)).resolves.toEqual({ sid: 'X1' });
  expect(api.calls).toHaveLength(1);
  expect(api.calls[0]).toMatchObject({ method: 'POST', url: BASE + path, body });
});

it.each<[string, (c: KoreClient) => Promise<unknown>]>([
  ['sendIpCommand', c => c.superSim.sendIpCommand('HS1', 'hi', 80)],
  ['sendSmsCommand', c => c.superSim.sendSmsCommand('HS1', 'hi')]
])('%s is sent only once on a server error', async (_name, run) => {
  api.reply(json(500, {}));
  await expect(run(client)).rejects.toMatchObject({ status: 500 });
  expect(api.calls).toHaveLength(1);
});
