// Generated from KORE's OpenAPI spec (connectivity-pro v1). Names match the API's own.

export interface ListPlansResponse {
  plans?: {
    plan?: {
      'plan-name'?: string;
      'plan-id'?: string;
      'plan-type-id'?: string;
      'usage-type'?: 'DATA' | 'SMS' | 'VOICE';
      'service-type-id'?: string;
    };
  }[];
}

export interface ListPlanTypesResponse {
  'plan-types'?: {
    'plan-type-id'?: string;
    'plan-type-name'?: string;
  }[];
}

export interface GetPlanResponse {
  plan?: {
    'plan-name'?: string;
    'plan-id'?: string;
    'plan-type-id'?: string;
    'usage-type'?: 'DATA' | 'SMS' | 'VOICE';
    'service-type-id'?: string;
  };
}

export interface ListServiceTypesResponse {
  'service-types'?: {
    'service-type-id'?: string;
    'service-type-name'?: string;
  }[];
}

export interface GetServiceTypeResponse {
  'service-type-id'?: string;
  'service-type-name'?: string;
}

export interface ListFeaturesResponse {
  features?: {
    feature?: {
      'usage-type'?: 'DATA' | 'SMS' | 'VOICE';
      'feature-name'?: string;
      'feature-id'?: string;
      description?: string;
      'service-type-id'?: string;
    };
  }[];
}

export interface GetFeatureResponse {
  'usage-type'?: 'DATA' | 'SMS' | 'VOICE';
  'feature-name'?: string;
  'feature-id'?: string;
  description?: string;
  'service-type-id'?: string;
}

export interface GetSubscriptionUsageOptions {
  startDate: string;
  endDate: string;
  source?: 'cdr';
  includePlanName?: boolean;
}

export interface GetSubscriptionUsageResponse {
  source?: string;
  'subscription-id'?: string;
  data?: {
    'total-usage'?: number;
    unit?: string;
    'daily-usages'?: {
      date?: string;
      'total-usage'?: number;
      unit?: string;
    }[];
  };
  sms?: {
    'total-usage'?: number;
    unit?: string;
    'daily-usages'?: {
      date?: string;
      'total-usage'?: number;
      unit?: string;
    }[];
  };
  voice?: {
    'total-usage'?: number;
    unit?: string;
    'daily-usages'?: {
      date?: string;
      'total-usage'?: number;
      unit?: string;
    }[];
  };
}

export interface GetPlanUsageOptions {
  startDate: string;
  endDate: string;
  source?: 'cdr';
}

export interface GetPlanUsageResponse {
  source?: string;
  'plan-id'?: string;
  'total-usage'?: number;
  unit?: string;
  'daily-usages'?: {
    date?: string;
    'total-usage'?: number;
    unit?: string;
  }[];
}

export interface ListProvisioningRequestsOptions {
  page?: number;
  take?: number;
  subscriptionId?: string;
  iccid?: string;
}

export interface ListProvisioningRequestsResponse {
  'total-records'?: number;
  'total-pages'?: number;
  page?: number;
  records?: {
    'provisioning-request-id'?: string;
    'date-completed'?: string;
    'request-status'?: string;
    'number-of-subscriptions'?: number;
    'service-type'?: string;
    'date-created'?: string;
    'request-type'?: string;
    source?: string;
    'provisioned-by'?: string;
    'activation-profile-id'?: string;
  }[];
}

export type CreateProvisioningRequestRequest = ({
  suspend?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
} | {
  activate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
      imei?: string;
    }[];
    'mail-to'?: string;
    'activation-state': 'active' | 'test' | 'ready';
    'activation-profile-id'?: string;
    sku?: string;
    'service-type-info'?: {
      'aus-ipnd-info'?: {
        title?: string;
        'first-name'?: string;
        'last-name'?: string;
        address?: string;
      };
    };
  };
} | {
  deactivate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
} | {
  'plan-feature-change'?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'activation-profile-id': string;
    'mail-to'?: string;
  };
} | {
  reactivate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
} | {
  terminate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
    'force-enabled-esim-profile-termination'?: boolean;
  };
});

export interface CreateProvisioningRequestResponse {
  status?: string;
  data?: {
    'provisioning-request-id'?: string;
    message?: string;
  };
}

export interface SuspendSimsRequest {
  suspend?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
}

export type SuspendSimsResponse = CreateProvisioningRequestResponse;

export interface ActivateSimsRequest {
  activate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
      imei?: string;
    }[];
    'mail-to'?: string;
    'activation-state': 'active' | 'test' | 'ready';
    'activation-profile-id'?: string;
    sku?: string;
    'service-type-info'?: {
      'aus-ipnd-info'?: {
        title?: string;
        'first-name'?: string;
        'last-name'?: string;
        address?: string;
      };
    };
  };
}

export type ActivateSimsResponse = CreateProvisioningRequestResponse;

export interface DeactivateSimsRequest {
  deactivate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
}

export type DeactivateSimsResponse = CreateProvisioningRequestResponse;

export interface ChangePlanRequest {
  'plan-feature-change'?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'activation-profile-id': string;
    'mail-to'?: string;
  };
}

export type ChangePlanResponse = CreateProvisioningRequestResponse;

export interface ReactivateSimsRequest {
  reactivate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
  };
}

export type ReactivateSimsResponse = CreateProvisioningRequestResponse;

export interface TerminateSimsRequest {
  terminate?: {
    subscriptions: {
      'subscription-id'?: string;
      iccid?: string;
    }[];
    'mail-to'?: string;
    'force-enabled-esim-profile-termination'?: boolean;
  };
}

export type TerminateSimsResponse = CreateProvisioningRequestResponse;

export interface GetProvisioningRequestResponse {
  'request-type'?: {
    subscriptions?: {
      'subscription-id'?: string;
      iccid?: string;
      'completion-status'?: string;
      'error-message'?: string;
    }[];
    status?: 'submitted' | 'failed' | 'pending' | 'completed';
    'provisioning-request-id'?: string;
    'date-completed'?: string;
    'service-type'?: string;
    'number-of-subscriptions'?: number;
    'date-created'?: string;
    'request-type'?: string;
    'provisioned-by'?: string;
    'account-id'?: string;
    'activation-profile-id'?: string;
  };
}

export interface ListSubscriptionsOptions {
  pageIndex: number;
  maxPageItem: number;
  sortField?: 'subscription-id' | 'iccid' | 'service-type-id' | 'cost-center-id';
  sortDirection?: 'Asc' | 'Desc';
  imsi?: string;
  imei?: string;
  iccid?: string;
  eid?: string;
  simState?: string;
  msisdn?: string;
  showStateHistory?: true | false;
  lastModifiedFrom?: string;
  lastModifiedTo?: string;
}

export interface ListSubscriptionsResponse {
  'page-info-result'?: {
    'total-count'?: number;
    'page-index'?: number;
    'max-page-item'?: number;
  };
  subscriptions?: {
    'subscription-id'?: string;
    iccid?: string;
    eid?: string;
    'rsp-state'?: string;
    'product-offer'?: string;
    'product-offer-type'?: string;
    imei?: string;
    imsi?: string;
    serial?: string;
    model?: string;
    msisdns?: {
      msisdn?: string;
    }[];
    'last-active-profile'?: {
      'profile-id'?: number;
      'start-datetime-utc'?: string;
    }[];
    'last-active-imsi-msisdn'?: {
      msisdn?: string;
      imsi?: string;
      'start-datetime-utc'?: string;
    }[];
    'last-effective-date-of-states'?: {
      state?: string;
      'start-date-time-utc'?: string;
    }[];
    'service-type-id'?: string;
    states?: {
      state?: 'Stock' | 'Active' | 'Suspend' | 'Suspend With Charge' | 'Deactivated' | 'Pending Scrap' | 'Scrapped' | 'Barred';
      'state-id'?: string;
      'start-datetime-utc'?: string;
      'end-datetime-utc'?: string;
      'is-current'?: boolean;
    }[];
    'cost-center-id'?: string;
    profiles?: {
      'profile-id'?: string;
      'start-datetime-utc'?: string;
      'end-datetime-utc'?: string;
      'is-current'?: boolean;
    }[];
    'apn-data'?: {
      'ip-address'?: string;
      'apn-id'?: string;
    }[];
    'additional-fields'?: {
      key?: string;
      value?: string;
    }[];
  }[];
}

export interface UpdateSubscriptionRequest {
  'subscription-request': {
    subscriptions: {
      'subscription-id': string;
      'additional-fields'?: {
        key?: string;
        value?: string;
      }[];
    }[];
  };
}

export interface UpdateSubscriptionResponse {
  'subscription-request-id'?: string;
  'subscription-request-type'?: string[];
  'subscription-request-status'?: string;
}

export interface UpdateConnectedHardwareRequest {
  'subscription-request': {
    subscriptions: {
      'subscription-id': string;
      'connected-hardware'?: {
        imei?: string;
        'serial-number'?: string;
        'model-number'?: string;
      };
    }[];
  };
}

export type UpdateConnectedHardwareResponse = UpdateSubscriptionResponse;

export interface TransferSimRequest {
  'subscription-request': {
    subscriptions: {
      'subscription-id': string;
      'destination-account-id': string;
    }[];
  };
}

export type TransferSimResponse = UpdateSubscriptionResponse;

export interface GetSubscriptionResponse {
  'subscription-id'?: string;
  iccid?: string;
  eid?: string;
  'rsp-state'?: string;
  'product-offer'?: string;
  'product-offer-type'?: string;
  imei?: string;
  imsi?: string;
  serial?: string;
  model?: string;
  msisdns?: {
    msisdn?: string;
  }[];
  'last-active-profile'?: {
    'profile-id'?: number;
    'start-datetime-utc'?: string;
  }[];
  'last-active-imsi-msisdn'?: {
    msisdn?: string;
    imsi?: string;
    'start-datetime-utc'?: string;
  }[];
  'last-effective-date-of-states'?: {
    state?: string;
    'start-date-time-utc'?: string;
  }[];
  'service-type-id'?: string;
  states?: {
    state?: 'Stock' | 'Active' | 'Suspend' | 'Suspend With Charge' | 'Deactivated' | 'Pending Scrap' | 'Scrapped' | 'Barred';
    'state-id'?: string;
    'start-datetime-utc'?: string;
    'end-datetime-utc'?: string;
    'is-current'?: boolean;
  }[];
  'cost-center-id'?: string;
  profiles?: {
    'profile-id'?: string;
    'start-datetime-utc'?: string;
    'end-datetime-utc'?: string;
    'is-current'?: boolean;
  }[];
  'apn-data'?: {
    'ip-address'?: string;
    'apn-id'?: string;
  }[];
  'additional-fields'?: {
    key?: string;
    value?: string;
  }[];
}

export interface GetSubscriptionRequestResponse {
  'subscription-request'?: {
    'subscription-id'?: string;
    'subscription-request-type'?: string;
    'subscription-request-status'?: 'Accepted (Sync)' | 'Rejected ( Sync )' | 'In-Progress' | 'Failed' | 'Completed';
    source?: string;
    'total-subscriptions'?: number;
    subscriptions?: {
      'subscription-request-id'?: string;
      status?: string;
      error?: string;
      'subscription-identifier'?: string;
      'subscription-identifier-value'?: string;
      'property-type'?: string;
    }[];
    'subscription-request-error'?: {
      'error-type'?: string;
      'error-code'?: string;
      'error-message'?: string;
    }[];
  };
}

export type UpdateSubscriptionCostCenterRequest = {
  'cost-center-pk': string;
  'subscription-id': string;
}[];

export interface UpdateSubscriptionCostCenterResponse {
  'subscription-request-type'?: string[];
  'subscription-request-id'?: string;
  'subscription-request-status'?: string;
}

export interface GetProfileResponse {
  features?: {
    'feature-id'?: string;
    'feature-name'?: string;
  }[];
  plans?: {
    'plan-id'?: string;
    'plan-name'?: string;
    'plan-type'?: string;
    'usage-type'?: 'DATA' | 'SMS' | 'VOICE';
  }[];
}

export interface ListAccountsOptions {
  email: string;
}

export interface ListAccountsResponse {
  account?: {
    'account-id'?: string;
    'account-number'?: number;
    'account-name'?: string;
  }[];
}

export type ListActivationProfilesResponse = {
  'activation-profile-id'?: string;
  'activation-profile-name'?: string;
  'created-date'?: string;
  'created-by'?: string;
}[];

export interface GetActivationProfileResponse {
  'activation-profile-id'?: string;
  'activation-profile-name'?: string;
  description?: string;
  'service-type-id'?: string;
  'product-offer'?: string;
  'created-date'?: string;
  'created-by'?: string;
  'plan-ids'?: {
    'plan-id'?: string;
  }[];
  'feature-ids'?: {
    'feature-id'?: string;
  }[];
}

export type ListCostCentersResponse = {
  'cost-center-id'?: string;
  'cost-center-name'?: string;
  'cost-center-pk'?: string;
}[];

export interface CreateCostCenterRequest {
  'cost-center-name': string;
}

export interface CreateCostCenterResponse {
  message?: string;
  'cost-center-id'?: string;
  'cost-center-pk'?: string;
  'cost-center-name'?: string;
}

export interface UpdateCostCenterRequest {
  'cost-center-name': string;
  'cost-center-pk': string;
}

export type UpdateCostCenterResponse = CreateCostCenterResponse;

export interface GetPingStatusResponse {
  status?: string;
}

export type ListEventsResponse = {
  'event-id'?: string;
  'event-name'?: string;
  'event-description'?: string;
  category?: string;
  'event-attributes'?: {
    name?: string;
    description?: string;
    type?: string;
  }[];
  actions?: string[];
  'default-frequency'?: string;
  'frequency-attribute'?: string;
  frequencies?: string[];
}[];

export interface ListRulesResponse {
  'account-id'?: string;
  rules?: {
    'rule-id'?: string;
    'rule-name'?: string;
    'event-name'?: string;
    enabled?: boolean;
    'date-added'?: string;
    'date-updated'?: string;
    conditions?: {
      'attribute-name'?: string;
      'condition-operator'?: string;
      'attribute-value'?: string;
    }[];
    actions?: {
      webhook?: {
        'webhook-url'?: string;
        'access-token'?: string;
        'access-token-key'?: string;
      };
      email?: {
        to?: string;
        cc?: string;
        bcc?: string;
      };
      'block-usage'?: {
        period?: string;
      };
    };
    'alert-strategy'?: {
      batching?: {
        type?: 'daily' | 'hourly';
        times?: string[];
      };
    };
  }[];
}

export interface CreateRuleRequest {
  'rule-name': string;
  'event-name': string;
  enabled: boolean;
  conditions: {
    'attribute-name'?: string;
    'condition-operator'?: string;
    'attribute-value'?: string;
  }[];
  actions: {
    webhook?: {
      'webhook-url': string;
      'access-token'?: string;
      'access-token-key'?: string;
    };
    email?: {
      to: string;
      cc?: string;
      bcc?: string;
    };
    'block-usage'?: {
      period: string;
    };
  };
  'alert-strategy'?: {
    batching?: {
      type?: 'daily' | 'hourly';
      times?: string[];
    };
  };
}

export interface CreateRuleResponse {
  'rule-id'?: string;
  message?: string[];
}

export type UpdateRuleRequest = CreateRuleRequest;

export type UpdateRuleResponse = CreateRuleResponse;

export interface ListAlertsOptions {
  startDate?: string;
  endDate?: string;
  pageIndex?: number;
  pageSize?: number;
}

export interface ListAlertsResponse {
  'page-index'?: number;
  'page-size'?: number;
  'total-records'?: number;
  alerts?: {
    id?: string;
    'rule-id'?: string;
    'date-added'?: string;
    'all-actions-complete'?: boolean;
    actions?: ({
      type?: 'webhook';
      'event-ids'?: string[];
      'fire-date'?: string;
      success?: boolean;
      details?: {
        url?: string;
        'access-token'?: string;
        payload?: {
          'alert-id'?: string;
          'alert-message-date'?: string;
          'rule-id'?: string;
          'rule-name'?: string;
          'event-name'?: string;
          account?: string;
          events?: Record<string, unknown>[];
        };
      };
    } | {
      type?: 'email';
      'event-ids'?: string[];
      'fire-date'?: string;
      success?: boolean;
      details?: {
        to?: string;
        cc?: string;
        bcc?: string;
      };
    } | {
      type?: 'block-Usage' | 'unblock-usage';
      'event-ids'?: string[];
      'fire-date'?: string;
      success?: boolean;
      details?: {
        'request-id'?: string;
        'subscription-id'?: string;
      };
    })[];
  }[];
}

export interface GetAlertResponse {
  id?: string;
  'rule-id'?: string;
  'date-added'?: string;
  'all-actions-complete'?: boolean;
  actions?: ({
    type?: 'webhook';
    'event-ids'?: string[];
    'fire-date'?: string;
    success?: boolean;
    details?: {
      url?: string;
      'access-token'?: string;
      payload?: {
        'alert-id'?: string;
        'alert-message-date'?: string;
        'rule-id'?: string;
        'rule-name'?: string;
        'event-name'?: string;
        account?: string;
        events?: Record<string, unknown>[];
      };
    };
  } | {
    type?: 'email';
    'event-ids'?: string[];
    'fire-date'?: string;
    success?: boolean;
    details?: {
      to?: string;
      cc?: string;
      bcc?: string;
    };
  } | {
    type?: 'block-Usage' | 'unblock-usage';
    'event-ids'?: string[];
    'fire-date'?: string;
    success?: boolean;
    details?: {
      'request-id'?: string;
      'subscription-id'?: string;
    };
  })[];
}

export type ListActionsResponse = {
  name?: string;
  description?: string;
  attributes?: {
    name?: string;
    description?: string;
    type?: string;
  }[];
}[];

export interface GetEsimSwitchRequestResponse {
  'esim-profile-switch-request-id'?: string;
  'activation-profile-id'?: string;
  'switch-request-type'?: 'SwitchProfile' | 'DownloadProfile' | 'EnableProfile' | 'DeleteProfile';
  'switch-request-date'?: string;
  'switch-request-status'?: string;
  'total-switch-processing'?: number;
  'total-switch-failed'?: number;
  'total-switch-completed'?: number;
  'total-switch-pending-network-connection'?: number;
  'total-switch-requested'?: number;
  eids?: {
    eid?: string;
    'new-subscription-id'?: string;
    'old-subscription-id'?: string;
    'switch-status'?: string;
    'switch-error-message'?: string;
  }[];
}

export interface ListEsimSwitchRequestsOptions {
  eid?: string;
  page?: number;
  take?: number;
}

export interface ListEsimSwitchRequestsResponse {
  'total-pages'?: number;
  page?: number;
  'total-records'?: number;
  records?: {
    'switch-request-type'?: 'SwitchProfile' | 'DownloadProfile' | 'EnableProfile' | 'DeleteProfile';
    'switch-request-date'?: string;
    'switch-request-status'?: string;
    'total-switch-processing'?: number;
    'total-switch-failed'?: number;
    'esim-profile-switch-request-id'?: string;
    'total-switch-completed'?: number;
    'total-switch-pending-network-connection'?: number;
    'total-switch-requested'?: number;
    'activation-profile-id'?: string;
  }[];
}

export interface CreateEsimSwitchRequestRequest {
  'activation-profile-id': string;
  'exclude-deactivation'?: boolean;
  'skip-session-check'?: boolean;
  'disable-autoretry'?: boolean;
  'suspend-old-subscription'?: boolean;
  sku?: string;
  subscriptions: {
    eid?: string;
    imei?: string;
  }[];
  'service-type-info'?: {
    'aus-ipnd-info'?: {
      address?: string;
      title?: string;
      'first-name'?: string;
      'last-name'?: string;
    };
  };
}

export interface CreateEsimSwitchRequestResponse {
  status?: string;
  data?: {
    'esim-profile-switch-request-id'?: string;
    message?: string;
  };
}

export interface RetryEsimSwitchRequestRequest {
  'esim-profile-switch-request-id': string;
  eids: string[];
  'skip-session-check': boolean;
}

export interface RetryEsimSwitchRequestResponse {
  status?: string;
  data?: {
    message?: string;
    'retry-response'?: {
      'accepted-eids'?: string[];
      'rejected-eids'?: string[];
    };
  };
}

export interface ListSessionsOptions {
  queryByField: 'subscription-id' | 'msisdn' | 'iccid';
  queryByValues: string[];
  includeActiveSessions?: boolean;
  dateRangeStart?: string;
  dateRangeEnd?: string;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
}

export type ListSessionsResponse = {
  'subscription-urn'?: string;
  'session-data'?: {
    sessions?: {
      'stop-time'?: string;
      'start-time'?: string;
      apn?: string;
      'session-id'?: string;
    }[];
    sort?: string[];
    page?: {
      size?: number;
      number?: number;
    };
  };
  iccid?: string;
  msisdn?: string;
  'session-count'?: number;
}[];

export interface ListSessionStatusOptions {
  queryByField: 'subscription-id' | 'msisdn' | 'iccid';
  queryByValues: string[];
  includeSessionTimestamp?: boolean;
}

export type ListSessionStatusResponse = {
  'subscription-id'?: string;
  msisdn?: string;
  iccid?: string;
  'in-session'?: boolean;
  'last-updated-time'?: string;
}[];

export interface EnableEsimProfileRequest {
  enable: {
    subscriptions: {
      eid: string;
      iccid: string;
    }[];
    'skip-session-check'?: boolean;
    'disable-autoretry'?: boolean;
  };
}

export interface EnableEsimProfileResponse {
  data?: {
    'request-id'?: string;
    message?: string;
  };
  status?: string;
}

export interface DownloadEsimProfileRequest {
  download: {
    'activation-profile-id': string;
    'skip-session-check'?: boolean;
    'disable-autoretry'?: boolean;
    sku?: string;
    subscriptions: {
      eid: string;
      imei?: string;
    }[];
    'service-type-info'?: {
      'aus-ipnd-info'?: {
        address?: string;
        title?: string;
        'first-name'?: string;
        'last-name'?: string;
      };
    };
  };
}

export type DownloadEsimProfileResponse = EnableEsimProfileResponse;

export interface DeleteEsimProfileRequest {
  delete: {
    subscriptions: {
      eid: string;
      iccid: string;
    }[];
    'skip-session-check'?: boolean;
    'disable-autoretry'?: boolean;
  };
}

export type DeleteEsimProfileResponse = EnableEsimProfileResponse;

export interface CancelEsimSwitchRequestRequest {
  'request-id': string;
  eids?: string[];
  'cancel-autoretry'?: boolean;
}

export interface CancelEsimSwitchRequestResponse {
  data?: {
    message?: string;
    'cancel-response'?: {
      'accepted-eids'?: string[];
      'rejected-eids'?: string[];
    };
  };
  status?: string;
}

export interface GetEsimProfileStatusOptions {
  eid?: string;
  iccid?: string;
}

export interface GetEsimProfileStatusResponse {
  subscriptions?: {
    iccid?: string;
    'product-offer'?: string;
    state?: string;
    'profile-status'?: string;
    'subscription-id'?: string;
    'is-fallback'?: boolean;
  }[];
}

export interface ListDiagnosticsOptions {
  page?: number;
  take?: number;
  subscriptionId?: string;
  iccid?: string;
  msisdn?: string;
}

export interface ListDiagnosticsResponse {
  'total-records'?: number;
  'total-pages'?: number;
  page?: number;
  records?: {
    'diagnostic-request-id'?: string;
    'number-of-subscriptions'?: number;
    'service-type'?: string;
    'date-created'?: string;
    'request-type'?: string;
    'date-completed'?: string;
    source?: string;
    'requested-by'?: string;
    'account-id'?: string;
    'request-status'?: string;
  }[];
}

export interface CreateDiagnosticRequest {
  'cancel-device-location'?: {
    subscription: {
      'subscription-id'?: string;
      iccid?: string;
      msisdn?: string;
    };
  };
}

export interface CreateDiagnosticResponse {
  status?: string;
  data?: {
    'diagnostics-request-id'?: string;
    message?: string;
  };
}

export interface GetDiagnosticResponse {
  'request-type'?: {
    subscriptions?: {
      'subscription-id'?: string;
      iccid?: string;
      'completion-status'?: string;
    }[];
    status?: 'submitted' | 'failed' | 'pending' | 'completed';
    'diagnostics-request-id'?: string;
    'number-of-subscriptions'?: number;
    'service-type'?: string;
    'date-created'?: string;
    'request-type'?: string;
    'date-completed'?: string;
    source?: string;
    'requested-by'?: string;
    'account-id'?: string;
    'error-message'?: string;
  };
}

export interface GetDailySubscriptionsReportOptions {
  date?: string;
}

export interface GetDailySubscriptionsReportResponse {
  'file-details'?: {
    'file-name'?: string;
    'file-type'?: string;
    'file-generation-date'?: string;
    checksum?: {
      type?: string;
      value?: string;
    };
    'signed-url'?: string;
  };
}
