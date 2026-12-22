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
