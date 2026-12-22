export interface SendSmsRequest {
  message: string;
  /** Identify the SIM by one of subscription-id, iccid or msisdn */
  'subscription-id'?: string;
  iccid?: string;
  msisdn?: string;
  from?: string;
}

export interface SendSmsResponse {
  /** Message ID */
  mid?: string;
  code?: number;
  message?: string;
  status?: string;
}

export interface ListSmsMessagesOptions {
  accountId?: string;
  msisdn?: string;
  iccid?: string;
  /** YYYY-MM-DD, in UTC */
  fromDate?: string;
  /** YYYY-MM-DD, in UTC */
  toDate?: string;
  direction?: 'to_sim' | 'from_sim';
  /** Message ID */
  mid?: string;
  pageIndex?: number;
  maxPageItem?: number;
  sortOrder?: 'asc' | 'desc';
}

export interface SmsMessage {
  mid?: string;
  'account-id'?: string;
  organization?: string;
  iccid?: string;
  msisdn?: string;
  'short-code'?: string;
  'service-type-id'?: number;
  action?: string;
  detail?: string;
  status?: string;
  'date-created'?: string;
}

export interface SmsMessageList {
  messages?: SmsMessage[];
  'page-info-result'?: {
    'total-count'?: number;
    'page-index'?: number;
    'max-page-item'?: number;
  };
}
