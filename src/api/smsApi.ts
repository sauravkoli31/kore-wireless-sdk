import type { ListSmsMessagesOptions, SendSmsRequest, SendSmsResponse, SmsMessageList } from '../types/sms';
import { buildQuery, toKebabCase } from '../utils/query';
import { DeveloperPortalApi } from './developerPortalApi';

/** SMS to and from ConnectivityPro SIMs. Uses the Developer portal credentials. */
export class SmsApi extends DeveloperPortalApi {
  protected baseURL = 'https://api.korewireless.com/sms';

  /**
   * Send an SMS to a SIM. Only retried when rate limited, so it is not sent twice.
   * @param accountId - Account the SIM belongs to
   */
  async sendMessage(accountId: string, request: SendSmsRequest): Promise<SendSmsResponse> {
    return this.send('POST', '/messages/send', request, buildQuery({ accountId }, toKebabCase));
  }

  /**
   * List messages
   */
  async listMessages(options: ListSmsMessagesOptions = {}): Promise<SmsMessageList> {
    return this.get('/messages', buildQuery(options, toKebabCase));
  }

  /**
   * List messages through the older endpoint
   * @deprecated KORE plans to retire this endpoint. Use `listMessages`.
   */
  async listMessagesLegacy(options: ListSmsMessagesOptions = {}): Promise<SmsMessageList> {
    return this.get('/sms/messages', buildQuery(options, toKebabCase));
  }
}
