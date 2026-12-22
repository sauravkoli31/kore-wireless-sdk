import { BaseApi } from './baseApi';
import type { KoreClient } from './koreClient';
import { RateLimiter } from '../utils/rateLimiter';
import type {
  CommandCallbackOptions,
  CreateFleetRequest,
  Fleet,
  IpCommand,
  Sim,
  SmsCommand,
  UpdateSuperSimRequest
} from '../types/supersim';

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
}
