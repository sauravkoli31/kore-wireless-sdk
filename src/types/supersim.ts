import type { Meta, PaginationParams } from './wireless';

export interface Fleet {
  sid: string;
  account_sid: string;
  unique_name: string;
  data_enabled: boolean;
  data_limit: number;
  data_metering?: 'payg';
  sms_commands_enabled: boolean;
  sms_commands_url?: string;
  sms_commands_method?: 'GET' | 'POST';
  ip_commands_url?: string;
  ip_commands_method?: 'GET' | 'POST';
  network_access_profile_sid?: string;
  date_created: string;
  date_updated: string;
  url: string;
}

export interface CreateFleetRequest {
  /** SID or unique name of the Network Access Profile */
  NetworkAccessProfile: string;
  UniqueName?: string;
  DataEnabled?: boolean;
  DataLimit?: number;
  IpCommandsUrl?: string;
  IpCommandsMethod?: 'GET' | 'POST';
  SmsCommandsEnabled?: boolean;
  SmsCommandsUrl?: string;
  SmsCommandsMethod?: 'GET' | 'POST';
}

export interface Sim {
  sid: string;
  account_sid: string;
  unique_name: string;
  status: 'new' | 'ready' | 'active' | 'inactive' | 'scheduled';
  fleet_sid: string | null;
  iccid: string;
  date_created: string;
  date_updated: string;
  url: string;
  links: {
    billing_periods: string;
    sim_ip_addresses: string;
  };
}

export interface UpdateSuperSimRequest {
  UniqueName?: string;
  Status?: 'ready' | 'active' | 'inactive';
  /** SID or unique name of the Fleet */
  Fleet?: string;
  CallbackUrl?: string;
  CallbackMethod?: 'GET' | 'POST';
  AccountSid?: string;
}

export interface CommandCallbackOptions {
  callbackUrl?: string;
  callbackMethod?: 'GET' | 'POST';
}

export interface IpCommand {
  sid: string;
  account_sid: string;
  sim_sid: string;
  sim_iccid?: string;
  status: 'queued' | 'sent' | 'received' | 'failed';
  direction: 'to_sim' | 'from_sim';
  device_ip?: string;
  device_port?: number;
  payload: string;
  payload_type: 'text' | 'binary';
  date_created: string;
  date_updated: string;
  url: string;
}

export interface SmsCommand {
  sid: string;
  account_sid: string;
  sim_sid: string;
  status: 'queued' | 'sent' | 'delivered' | 'received' | 'failed';
  direction: 'to_sim' | 'from_sim';
  payload: string;
  date_created: string;
  date_updated: string;
  url: string;
}

export type UpdateFleetRequest = Partial<Omit<CreateFleetRequest, 'DataEnabled' | 'SmsCommandsEnabled'>>;

export interface BillingPeriod {
  sid: string;
  account_sid: string;
  sim_sid: string;
  start_time: string;
  end_time: string | null;
  period_type: 'ready' | 'active';
  date_created: string;
  date_updated: string;
}

export interface SimIpAddress {
  ip_address: string;
  ip_address_version: 'IPv4' | 'IPv6';
}

export type EsimProfileStatus = 'new' | 'reserving' | 'available' | 'downloaded' | 'installed' | 'failed';

export interface EsimProfile {
  sid: string;
  account_sid: string;
  iccid: string | null;
  sim_sid: string | null;
  status: EsimProfileStatus;
  eid: string | null;
  smdp_plus_address: string | null;
  matching_id: string | null;
  activation_code: string | null;
  error_code: string | null;
  error_message: string | null;
  date_created: string;
  date_updated: string;
  url: string;
}

export interface CreateEsimProfileRequest {
  Eid?: string;
  GenerateMatchingId?: boolean;
  CallbackUrl?: string;
  CallbackMethod?: 'GET' | 'POST';
}

export interface Network {
  sid: string;
  friendly_name: string;
  iso_country: string;
  identifiers: unknown[];
  url: string;
}

export interface NetworkAccessProfile {
  sid: string;
  unique_name: string | null;
  account_sid: string;
  date_created: string;
  date_updated: string;
  url: string;
  links: Record<string, string>;
}

export interface NetworkAccessProfileNetwork extends Network {
  network_access_profile_sid: string;
}

export type SettingsUpdateStatus = 'scheduled' | 'in-progress' | 'successful' | 'failed';

export interface SettingsUpdate {
  sid: string;
  iccid: string;
  sim_sid: string;
  status: SettingsUpdateStatus;
  packages: unknown[];
  date_completed: string | null;
  date_created: string;
  date_updated: string;
}

export interface SuperSimUsageRecord {
  account_sid: string;
  sim_sid: string | null;
  network_sid: string | null;
  fleet_sid: string | null;
  iso_country: string | null;
  period: unknown;
  data_upload: number;
  data_download: number;
  data_total: number;
  data_total_billed: number;
  billed_unit: string | null;
}

export interface ListSuperSimsOptions extends PaginationParams {
  status?: Sim['status'];
  /** SID or unique name of a Fleet */
  fleet?: string;
  iccid?: string;
}

export interface ListFleetsOptions extends PaginationParams {
  networkAccessProfile?: string;
}

export interface ListEsimProfilesOptions extends PaginationParams {
  eid?: string;
  simSid?: string;
  status?: EsimProfileStatus;
}

export interface ListIpCommandsOptions extends PaginationParams {
  sim?: string;
  simIccid?: string;
  status?: IpCommand['status'];
  direction?: IpCommand['direction'];
}

export interface ListSmsCommandsOptions extends PaginationParams {
  sim?: string;
  status?: SmsCommand['status'];
  direction?: SmsCommand['direction'];
}

export interface ListNetworksOptions extends PaginationParams {
  isoCountry?: string;
  mcc?: string;
  mnc?: string;
}

export interface ListSettingsUpdatesOptions extends PaginationParams {
  sim?: string;
  status?: SettingsUpdateStatus;
}

export interface ListSuperSimUsageOptions extends PaginationParams {
  sim?: string;
  fleet?: string;
  network?: string;
  isoCountry?: string;
  group?: 'sim' | 'fleet' | 'network' | 'isoCountry';
  granularity?: 'hour' | 'day' | 'all';
  /** ISO 8601 time, inclusive */
  startTime?: string;
  /** ISO 8601 time, exclusive */
  endTime?: string;
}

/** A page of results, listed under the given key */
export type Page<Key extends string, Item> = Record<Key, Item[]> & { meta: Meta };
