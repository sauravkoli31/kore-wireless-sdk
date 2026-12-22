import { BaseApi } from './baseApi';
import type { KoreClient } from './koreClient';
import { RateLimiter } from '../utils/rateLimiter';
import type {
  BillingPeriod,
  CommandCallbackOptions,
  CreateEsimProfileRequest,
  CreateFleetRequest,
  EsimProfile,
  Fleet,
  IpCommand,
  ListEsimProfilesOptions,
  ListFleetsOptions,
  ListIpCommandsOptions,
  ListNetworksOptions,
  ListSettingsUpdatesOptions,
  ListSmsCommandsOptions,
  ListSuperSimUsageOptions,
  ListSuperSimsOptions,
  Network,
  NetworkAccessProfile,
  NetworkAccessProfileNetwork,
  Page,
  SettingsUpdate,
  Sim,
  SimIpAddress,
  SmsCommand,
  SuperSimUsageRecord,
  UpdateFleetRequest,
  UpdateSuperSimRequest
} from '../types/supersim';
import type { PaginationParams } from '../types/wireless';
import { buildQuery, toPascalCase } from '../utils/query';

export class SuperSimApi extends BaseApi {
  protected basePath = '/v1';
  protected baseURL = 'https://supersim.api.korewireless.com';

  constructor(client: KoreClient) {
    const rateLimiter = new RateLimiter(10); // Only pass maxRequests
    super(client, rateLimiter);
  }

  /**
   * Create a new fleet
   */
  async createFleet(request: CreateFleetRequest): Promise<Fleet> {
    return this.post<Fleet>('/Fleets', { ...request });
  }

  /**
   * Register a new SIM
   */
  async registerSim(iccid: string, registrationCode: string): Promise<Sim> {
    return this.post<Sim>('/Sims', {
      Iccid: iccid,
      RegistrationCode: registrationCode
    });
  }

  /**
   * Update a SIM
   */
  async updateSim(sid: string, request: UpdateSuperSimRequest): Promise<Sim> {
    return this.post<Sim>(`/Sims/${sid}`, { ...request });
  }

  /**
   * Send an IP command to a SIM. Only retried when rate limited, so it is not sent twice.
   */
  async sendIpCommand(simSid: string, payload: string, devicePort: number, options: {
    payloadType?: 'text' | 'binary';
  } & CommandCallbackOptions = {}): Promise<IpCommand> {
    return this.post<IpCommand>('/IpCommands', {
      Sim: simSid,
      Payload: payload,
      DevicePort: devicePort,
      PayloadType: options.payloadType,
      CallbackUrl: options.callbackUrl,
      CallbackMethod: options.callbackMethod
    }, { retryOnlyWhenRateLimited: true });
  }

  /**
   * Send an SMS command to a SIM. Only retried when rate limited, so it is not sent twice.
   */
  async sendSmsCommand(simSid: string, payload: string, options: CommandCallbackOptions = {}): Promise<SmsCommand> {
    return this.post<SmsCommand>('/SmsCommands', {
      Sim: simSid,
      Payload: payload,
      CallbackUrl: options.callbackUrl,
      CallbackMethod: options.callbackMethod
    }, { retryOnlyWhenRateLimited: true });
  }

  /**
   * List fleets
   */
  async listFleets(options: ListFleetsOptions = {}): Promise<Page<'fleets', Fleet>> {
    return this.get('/Fleets', buildQuery(options, toPascalCase));
  }

  /**
   * Get a fleet
   */
  async getFleet(sid: string): Promise<Fleet> {
    return this.get(`/Fleets/${encodeURIComponent(sid)}`);
  }

  /**
   * Update a fleet
   */
  async updateFleet(sid: string, request: UpdateFleetRequest): Promise<Fleet> {
    return this.post(`/Fleets/${encodeURIComponent(sid)}`, { ...request });
  }

  /**
   * List SIMs
   */
  async listSims(options: ListSuperSimsOptions = {}): Promise<Page<'sims', Sim>> {
    return this.get('/Sims', buildQuery(options, toPascalCase));
  }

  /**
   * Get a SIM
   */
  async getSim(sid: string): Promise<Sim> {
    return this.get(`/Sims/${encodeURIComponent(sid)}`);
  }

  /**
   * List the billing periods of a SIM
   */
  async listBillingPeriods(simSid: string, options: PaginationParams = {}): Promise<Page<'billing_periods', BillingPeriod>> {
    return this.get(`/Sims/${encodeURIComponent(simSid)}/BillingPeriods`, buildQuery(options, toPascalCase));
  }

  /**
   * List the IP addresses of a SIM
   */
  async listIpAddresses(simSid: string, options: PaginationParams = {}): Promise<Page<'ip_addresses', SimIpAddress>> {
    return this.get(`/Sims/${encodeURIComponent(simSid)}/IpAddresses`, buildQuery(options, toPascalCase));
  }

  /**
   * List IP commands
   */
  async listIpCommands(options: ListIpCommandsOptions = {}): Promise<Page<'ip_commands', IpCommand>> {
    return this.get('/IpCommands', buildQuery(options, toPascalCase));
  }

  /**
   * Get an IP command, for example to check whether it was sent
   */
  async getIpCommand(sid: string): Promise<IpCommand> {
    return this.get(`/IpCommands/${encodeURIComponent(sid)}`);
  }

  /**
   * List SMS commands
   */
  async listSmsCommands(options: ListSmsCommandsOptions = {}): Promise<Page<'sms_commands', SmsCommand>> {
    return this.get('/SmsCommands', buildQuery(options, toPascalCase));
  }

  /**
   * Get an SMS command, for example to check whether it was delivered
   */
  async getSmsCommand(sid: string): Promise<SmsCommand> {
    return this.get(`/SmsCommands/${encodeURIComponent(sid)}`);
  }

  /**
   * Order an eSIM profile. Only retried when rate limited, so it is not ordered twice.
   */
  async createEsimProfile(request: CreateEsimProfileRequest = {}): Promise<EsimProfile> {
    return this.post('/ESimProfiles', { ...request }, { retryOnlyWhenRateLimited: true });
  }

  /**
   * List eSIM profiles
   */
  async listEsimProfiles(options: ListEsimProfilesOptions = {}): Promise<Page<'esim_profiles', EsimProfile>> {
    return this.get('/ESimProfiles', buildQuery(options, toPascalCase));
  }

  /**
   * Get an eSIM profile
   */
  async getEsimProfile(sid: string): Promise<EsimProfile> {
    return this.get(`/ESimProfiles/${encodeURIComponent(sid)}`);
  }

  /**
   * List cellular networks
   */
  async listNetworks(options: ListNetworksOptions = {}): Promise<Page<'networks', Network>> {
    return this.get('/Networks', buildQuery(options, toPascalCase));
  }

  /**
   * Get a cellular network
   */
  async getNetwork(sid: string): Promise<Network> {
    return this.get(`/Networks/${encodeURIComponent(sid)}`);
  }

  /**
   * Create a Network Access Profile. Only retried when rate limited, so it is not created twice.
   * @param request.Networks - SIDs of the networks SIMs can connect to
   */
  async createNetworkAccessProfile(
    request: { UniqueName?: string; Networks?: string[] } = {}
  ): Promise<NetworkAccessProfile> {
    return this.post('/NetworkAccessProfiles', { ...request }, { retryOnlyWhenRateLimited: true });
  }

  /**
   * List Network Access Profiles
   */
  async listNetworkAccessProfiles(options: PaginationParams = {}): Promise<Page<'network_access_profiles', NetworkAccessProfile>> {
    return this.get('/NetworkAccessProfiles', buildQuery(options, toPascalCase));
  }

  /**
   * Get a Network Access Profile
   */
  async getNetworkAccessProfile(sid: string): Promise<NetworkAccessProfile> {
    return this.get(`/NetworkAccessProfiles/${encodeURIComponent(sid)}`);
  }

  /**
   * Rename a Network Access Profile
   */
  async updateNetworkAccessProfile(sid: string, request: { UniqueName?: string }): Promise<NetworkAccessProfile> {
    return this.post(`/NetworkAccessProfiles/${encodeURIComponent(sid)}`, { ...request });
  }

  /**
   * List the networks in a Network Access Profile
   */
  async listNetworkAccessProfileNetworks(profileSid: string, options: PaginationParams = {}): Promise<Page<'networks', NetworkAccessProfileNetwork>> {
    return this.get(`/NetworkAccessProfiles/${encodeURIComponent(profileSid)}/Networks`, buildQuery(options, toPascalCase));
  }

  /**
   * Add a network to a Network Access Profile
   */
  async addNetworkAccessProfileNetwork(profileSid: string, networkSid: string): Promise<NetworkAccessProfileNetwork> {
    return this.post(`/NetworkAccessProfiles/${encodeURIComponent(profileSid)}/Networks`, { Network: networkSid });
  }

  /**
   * Get a network in a Network Access Profile
   */
  async getNetworkAccessProfileNetwork(profileSid: string, networkSid: string): Promise<NetworkAccessProfileNetwork> {
    return this.get(`/NetworkAccessProfiles/${encodeURIComponent(profileSid)}/Networks/${encodeURIComponent(networkSid)}`);
  }

  /**
   * Remove a network from a Network Access Profile
   */
  async removeNetworkAccessProfileNetwork(profileSid: string, networkSid: string): Promise<void> {
    return this.delete(`/NetworkAccessProfiles/${encodeURIComponent(profileSid)}/Networks/${encodeURIComponent(networkSid)}`);
  }

  /**
   * List over-the-air settings updates
   */
  async listSettingsUpdates(options: ListSettingsUpdatesOptions = {}): Promise<Page<'settings_updates', SettingsUpdate>> {
    return this.get('/SettingsUpdates', buildQuery(options, toPascalCase));
  }

  /**
   * List data usage
   */
  async listUsageRecords(options: ListSuperSimUsageOptions = {}): Promise<Page<'usage_records', SuperSimUsageRecord>> {
    return this.get('/UsageRecords', buildQuery(options, toPascalCase));
  }
}
